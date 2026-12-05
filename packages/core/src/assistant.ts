import { formatCurrency, formatDateLong } from './formatters';
import { normalizePixKey, parseMoney, readBoleto, validateCommand } from './ledger';
import type { LedgerCommand, LedgerShortcut, LedgerSnapshot } from './ledger';

export type AssistantAction =
  | { type: 'command'; command: LedgerCommand; summary: string }
  | { type: 'card-block'; block: boolean }
  | { type: 'open'; shortcut: LedgerShortcut };

export type AssistantReply = {
  text: string;
  action?: AssistantAction;
  suggestions: string[];
};

export const assistantSuggestions = [
  'Qual meu saldo?',
  'Quanto devo na fatura?',
  'Pix de R$ 10 para jorge@example.com',
  'Bloquear meu cartão',
];

function reply(text: string, action?: AssistantAction): AssistantReply {
  return { text, ...(action ? { action } : {}), suggestions: [...assistantSuggestions] };
}

function normalize(text: string) {
  return text.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
}

const moneyPattern = /(?:r\$\s*(\d{1,3}(?:\.\d{3})+|\d{1,6})(?:,\d{1,2})?|\b(\d{1,3}(?:\.\d{3})+|\d{1,6})(?:,\d{1,2})?(?:\s*reais?)?\b)/i;

function extractMoney(text: string) {
  const match = moneyPattern.exec(text);
  const value = match?.[1] ?? match?.[2];
  return match && value ? { cents: parseMoney(value), matched: match[0] } : null;
}

function extractBoleto(text: string) {
  const candidates = text.match(/(?:\d[ .-]?){43,46}\d/g) ?? [];
  return candidates.find((candidate) => {
    const length = candidate.replace(/\D/g, '').length;
    return length === 44 || length === 47;
  }) ?? null;
}

function extractPixKey(text: string, amount: string | null) {
  const source = amount ? text.replace(amount, ' ') : text;
  const candidates = [
    source.match(/[^\s@]+@[^\s@]+\.[^\s@]+/)?.[0],
    source.match(/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b|\b\d{11}\b/)?.[0],
    source.match(/\+?55[\d\s().-]{10,20}\d/)?.[0],
    source.match(/\b[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\b/i)?.[0],
  ];
  const found = candidates.find(Boolean);
  if (found) return found.startsWith('+') ? found.replace(/[\s().-]/g, '') : found;
  const hinted = /\b(?:para|chave)\s+(.+)$/i.exec(source)?.[1]?.trim().replace(/[.!?,;]+$/, '');
  return hinted?.split(/\s+/)[0] ?? '';
}

function commandReply(command: LedgerCommand, summary: string) {
  return reply(`${summary} Deseja confirmar?`, { type: 'command', command, summary });
}

function commandError(command: LedgerCommand, snapshot: LedgerSnapshot) {
  try {
    validateCommand(command, snapshot);
    return null;
  } catch (cause) {
    return cause instanceof Error ? cause.message : 'Não foi possível preparar essa operação.';
  }
}

export function interpretMessage(text: string, snapshot: LedgerSnapshot): AssistantReply {
  const normalized = normalize(text);

  if (!normalized) return reply('Pode me contar no que você precisa de ajuda?');
  if (/\b(oi|ola|bom dia|boa tarde|boa noite|e ai)\b/.test(normalized)
    || /\b(o que voce faz|para que voce serve|como voce funciona)\b/.test(normalized)) {
    return reply('Olá! Sou a Senior IA, uma assistente local que funciona offline. Posso consultar seus dados e preparar operações simuladas para você confirmar.');
  }
  if (/\bparcelar\b|\bparcelamento\b/.test(normalized)) {
    return reply('Vou abrir as opções de parcelamento da fatura simulada.', { type: 'open', shortcut: 'invoice-plan' });
  }
  if (/\bpagar fatura\b|\bquitar fatura\b|\bpagar a fatura\b/.test(normalized)) {
    const extracted = extractMoney(normalized);
    const requested = extracted?.cents || snapshot.due;
    if (snapshot.due <= 0 || requested <= 0) return reply('Sua fatura está em dia.');
    if (snapshot.balance <= 0) return reply('Saldo insuficiente para pagar a fatura.');
    const cents = Math.min(requested, snapshot.due, snapshot.balance);
    const command: LedgerCommand = { kind: 'invoice-pay', cents };
    const error = commandError(command, snapshot);
    if (error) return reply(error);
    return commandReply(command, `Pagar fatura de ${formatCurrency(cents / 100)}.`);
  }
  if (/\b(desbloquear|bloqueado|bloqueada)\b/.test(normalized) && /\bcartao\b/.test(normalized)) {
    if (!snapshot.card.blocked) return reply('Seu cartão já está desbloqueado.');
    return reply('Confirme para desbloquear seu cartão local.', { type: 'card-block', block: false });
  }
  if (/\bbloquear\b|\bbloqueie\b/.test(normalized)) {
    if (snapshot.card.blocked) return reply('Seu cartão já está bloqueado.');
    return reply('Confirme para bloquear seu cartão local.', { type: 'card-block', block: true });
  }
  if (/\btransferir\b|\btransferencia\b/.test(normalized)) {
    return reply('A transferência precisa de nome, agência e conta. Vou abrir o formulário local.', { type: 'open', shortcut: 'transfer' });
  }
  if (/\bresgatar\b|\bresgate\b/.test(normalized) || /\binvestir\b|\binvestimento\b/.test(normalized)) {
    const redeem = /\bresgatar\b|\bresgate\b/.test(normalized);
    const extracted = extractMoney(normalized);
    if (!extracted || extracted.cents <= 0) {
      return reply(`Qual valor você deseja ${redeem ? 'resgatar' : 'investir'}?`);
    }
    const command: LedgerCommand = { kind: redeem ? 'redeem' : 'invest', cents: extracted.cents };
    const error = commandError(command, snapshot);
    if (error) return reply(error);
    return commandReply(command, `${redeem ? 'Resgatar' : 'Investir'} ${formatCurrency(command.cents / 100)}.`);
  }
  if (/\bpix\b/.test(normalized)) {
    const extracted = extractMoney(normalized);
    const key = extractPixKey(normalized, extracted?.matched ?? null);
    if (!key) return reply('Qual chave PIX você quer usar?');
    if (!extracted || extracted.cents <= 0) return reply('Qual valor você quer enviar por PIX?');
    let destination: string;
    try {
      destination = normalizePixKey(key);
    } catch (cause) {
      return reply(cause instanceof Error ? cause.message : 'Informe uma chave PIX válida.');
    }
    const command: LedgerCommand = { kind: 'pix', destination, cents: extracted.cents };
    const error = commandError(command, snapshot);
    if (error) return reply(error);
    return commandReply(command, `Enviar PIX de ${formatCurrency(command.cents / 100)} para ${destination}.`);
  }
  if (/\bboleto\b/.test(normalized)) {
    const destination = extractBoleto(normalized);
    if (!destination) return reply('Vou abrir o formulário para você informar o boleto.', { type: 'open', shortcut: 'pay' });
    let amount = 0;
    try {
      amount = readBoleto(destination).cents;
    } catch (cause) {
      return reply(cause instanceof Error ? cause.message : 'Informe um boleto bancário válido.');
    }
    if (!amount) {
      const extracted = extractMoney(normalized.replace(destination, ' '));
      amount = extracted?.cents ?? 0;
    }
    if (!amount) return reply('Não consegui identificar o valor do boleto. Abra o formulário para conferir.');
    const command: LedgerCommand = { kind: 'pay', destination, cents: amount };
    const error = commandError(command, snapshot);
    if (error) return reply(error);
    return commandReply(command, `Pagar boleto de ${formatCurrency(amount / 100)}.`);
  }
  if (/\bquanto gastei\b|\btotal gasto\b|\bmeus gastos\b/.test(normalized)) {
    const spent = snapshot.movements.reduce((total, movement) => {
      const debit = movement.tipo === 'debito' || (movement.tipo == null && (movement.valor ?? 0) < 0);
      return debit ? total + Math.abs(movement.valor ?? 0) : total;
    }, 0);
    return reply(`Seus gastos registrados somam ${formatCurrency(spent)}.`);
  }
  if (/\b(extrato|ultimas transacoes|ultimas movimentacoes|movimentacoes recentes)\b/.test(normalized)) {
    const latest = snapshot.movements.slice(0, 3);
    if (!latest.length) return reply('Ainda não há movimentações registradas.');
    return reply(`Suas últimas movimentações:\n${latest.map((movement) => {
      const amount = Math.abs(movement.valor ?? 0) * (movement.tipo === 'debito' ? -1 : 1);
      return `${formatDateLong(movement.data)} · ${movement.descricao} · ${formatCurrency(amount)}`;
    }).join('\n')}`);
  }
  if (/\b(investido|investimentos)\b/.test(normalized)) {
    return reply(`Você tem ${formatCurrency(snapshot.invested / 100)} investidos.`);
  }
  if (/\b(fatura|quanto devo|valor da fatura)\b/.test(normalized)) {
    return reply(`O valor atual da sua fatura é ${formatCurrency(snapshot.due / 100)}.`);
  }
  if (/\blimite\b/.test(normalized)) {
    const extended = snapshot as LedgerSnapshot & {
      limit?: number;
      card: LedgerSnapshot['card'] & { limit?: number; availableLimit?: number };
    };
    const limit = extended.limit ?? extended.card.limit ?? extended.card.availableLimit;
    return limit !== undefined
      ? reply(`Seu limite disponível é ${formatCurrency(limit / 100)}.`)
      : reply('Para consultar seu limite disponível, abra Meus Cartões.');
  }
  if (/\bsaldo\b|\bquanto tenho\b|\bquanto eu tenho\b/.test(normalized)) {
    return reply(`Seu saldo disponível é ${formatCurrency(snapshot.balance / 100)}.`);
  }

  return reply('Não entendi. Posso consultar seus dados ou preparar uma operação simulada para sua confirmação.');
}
