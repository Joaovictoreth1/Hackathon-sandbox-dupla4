import { useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { interpretMessage } from '@dupla4/core/assistant';
import type { AssistantAction, AssistantReply } from '@dupla4/core/assistant';
import type { LedgerCommand, LedgerSnapshot } from '@dupla4/core';
import { money } from '../design-system/format';
import { Button, Card, Input } from '../design-system/ui';
import { useSimulatedLedger } from '../ledger/context';
import type { SimulatedDraft, SimulatedFlow, SimulatedOperation } from '../ledger/context';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  suggestions?: string[];
  action?: AssistantAction;
};

const welcome: Message = {
  id: 'welcome',
  role: 'assistant',
  text: 'Olá! Sou a Senior IA, assistente local e offline. Vou preparar as operações para você revisar e confirmar.',
  suggestions: [
    'Qual meu saldo?',
    'Quanto devo na fatura?',
    'Pix de R$ 10 para jorge@example.com',
    'Bloquear meu cartão',
  ],
};

function createMessage(role: Message['role'], text: string, extras: Partial<Message> = {}): Message {
  return { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, role, text, ...extras };
}

function assistantSnapshot(ledger: NonNullable<ReturnType<typeof useSimulatedLedger>>): LedgerSnapshot {
  return {
    balance: ledger.balanceCents ?? 0,
    invested: ledger.investedCents,
    due: ledger.dueCents ?? 0,
    card: { number: '0000', blocked: Number(ledger.cardBlocked) },
    keys: [],
    favorites: [],
    receipts: [],
    movements: ledger.entries.map((entry) => ({
      id: entry.id,
      data: entry.date,
      descricao: entry.description,
      valor: entry.amount,
      tipo: entry.kind === 'credit' ? 'credito' : 'debito',
    })),
    ...(ledger.limitCents !== null ? { limit: ledger.limitCents } : {}),
  } as LedgerSnapshot;
}

function draftFor(command: LedgerCommand): SimulatedDraft {
  const kind = command.kind as SimulatedOperation;
  let detail = 'Operação local simulada';
  if (command.kind === 'pix') detail = `PIX para ${command.destination}`;
  else if (command.kind === 'pay') detail = `Boleto simulado · final ${command.destination.replace(/\D/g, '').slice(-4)}`;
  else if (command.kind === 'transfer') detail = `Transferência para ${command.name}`;
  else if (command.kind === 'invest') detail = 'Investimento simulado';
  else if (command.kind === 'redeem') detail = 'Resgate de investimento simulado';
  else if (command.kind === 'invoice-pay') detail = 'Pagamento de fatura simulado';
  else if (command.kind === 'deposit') detail = 'Depósito simulado';
  return { kind, cents: command.cents, detail };
}

function openedFlow(shortcut: string): SimulatedFlow | null {
  if (shortcut === 'pay' || shortcut === 'pix' || shortcut === 'transfer' || shortcut === 'invest'
    || shortcut === 'invoice-plan') return shortcut;
  return null;
}

function receiptMessage(action: AssistantAction, amount: number, balance: number) {
  const value = money(amount / 100);
  const remaining = money(balance / 100);
  if (action.type === 'card-block') return `Pronto! Cartão ${action.block ? 'bloqueado' : 'desbloqueado'}.`;
  if (action.type !== 'command') return 'Pronto! Abri a opção solicitada.';
  if (action.command.kind === 'pix') return `Pronto! PIX de ${value} enviado. Saldo: ${remaining}.`;
  if (action.command.kind === 'invoice-pay') return `Pronto! Pagamento de fatura de ${value} realizado. Saldo: ${remaining}.`;
  return `Pronto! ${action.summary.replace(/\s*Deseja confirmar\??$/, '')} Saldo: ${remaining}.`;
}

function hiddenValues(reply: AssistantReply, visible: boolean): AssistantReply {
  if (visible) return reply;
  const revealsAmount = /\bR\$\s?[\d•]/.test(reply.text) || reply.action?.type === 'command';
  return revealsAmount
    ? { text: 'Seus valores estão ocultos. Toque no olho para exibir.', suggestions: reply.suggestions }
    : reply;
}

export function SeniorAssistantDialog({ onClose }: { onClose: () => void }) {
  const ledger = useSimulatedLedger();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([welcome]);
  const [input, setInput] = useState('');
  const [pending, setPending] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (!ledger) return null;
  const sessionLedger = ledger;

  function sendMessage(value: string) {
    const text = value.trim();
    if (!text) return;
    setMessages((current) => [...current, createMessage('user', text)]);
    setInput('');
    if (sessionLedger.balanceCents === null) {
      setMessages((current) => [...current, createMessage('assistant', 'Aguarde o carregamento da carteira local para consultar seus dados.')]);
      return;
    }

    const result = hiddenValues(interpretMessage(text, assistantSnapshot(sessionLedger)), sessionLedger.valuesVisible);
    const message = createMessage('assistant', result.text, { suggestions: result.suggestions, action: result.action });
    setMessages((current) => [...current, message]);
    if (result.action) setPending(message.id);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    sendMessage(input);
  }

  function cancel() {
    setPending(null);
    setMessages((current) => [...current, createMessage('assistant', 'Tudo bem. Nenhuma ação foi executada.')]);
  }

  function confirm(message: Message) {
    if (!message.action || busy) return;
    const action = message.action;
    if (action.type === 'open') {
      const flow = openedFlow(action.shortcut);
      if (flow) sessionLedger.openFlow(flow);
      else if (action.shortcut === 'digital-card') navigate('/cartoes');
      setPending(null);
      onClose();
      return;
    }
    setBusy(true);
    try {
      if (action.type === 'command') {
        const receipt = sessionLedger.apply(draftFor(action.command));
        const balance = (sessionLedger.balanceCents ?? 0)
          + (action.command.kind === 'redeem' || action.command.kind === 'deposit' ? receipt.cents : -receipt.cents);
        setMessages((current) => [...current, createMessage('assistant', receiptMessage(action, receipt.cents, balance))]);
      } else {
        sessionLedger.setCardBlocked(action.block);
        setMessages((current) => [...current, createMessage('assistant', `Pronto! Cartão ${action.block ? 'bloqueado' : 'desbloqueado'}.`)]);
      }
      setPending(null);
    } catch (cause) {
      setPending(null);
      setMessages((current) => [...current, createMessage('assistant', cause instanceof Error ? cause.message : 'Não foi possível concluir a operação local.')]);
    } finally {
      setBusy(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') onClose();
  }

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-canvas/90 p-4" onKeyDown={handleKeyDown}>
      <section role="dialog" aria-modal="true" aria-labelledby="senior-assistant-title"
        className="bubble senior-panel my-auto flex max-h-[92dvh] w-full max-w-xl flex-col border border-line bg-surface p-5 shadow-xl sm:p-7">
        <header className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 id="senior-assistant-title" className="font-display text-2xl font-bold tracking-[-0.03em]">Senior IA</h2>
            <p className="mt-1 text-xs text-muted">assistente local · funciona offline</p>
          </div>
          <Button kind="secondary" aria-label="Fechar Senior IA" className="min-h-10 px-3" onClick={onClose}>Fechar</Button>
        </header>
        <div aria-label="Conversa com Senior IA" className="min-h-48 flex-1 space-y-3 overflow-y-auto py-2">
          {messages.map((message) => (
            <div key={message.id} className={`flex flex-col gap-2 ${message.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`max-w-[90%] whitespace-pre-line rounded-2xl border p-3 text-sm ${
                message.role === 'user' ? 'border-primary bg-primary text-on-primary' : 'border-line bg-soft'
              }`}>
                {message.text}
                {message.action && pending === message.id ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button className="min-h-10 px-3" disabled={busy} aria-label="Confirmar ação" onClick={() => confirm(message)}>Confirmar</Button>
                    <Button kind="secondary" className="min-h-10 px-3" disabled={busy} onClick={cancel}>Cancelar</Button>
                  </div>
                ) : null}
              </div>
              {message.suggestions?.length ? (
                <div className="flex max-w-full flex-wrap gap-2">
                  {message.suggestions.map((suggestion) => (
                    <button key={suggestion} type="button" onClick={() => sendMessage(suggestion)}
                      className="rounded-full border border-line bg-soft px-3 py-2 text-left text-xs font-semibold hover:border-primary"
                      aria-label={`Sugestão: ${suggestion}`}>{suggestion}</button>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
        </div>
        <form onSubmit={submit} className="mt-4 flex items-end gap-2 border-t border-line pt-4">
          <Input id="senior-assistant-message" label="Mensagem para Senior IA" value={input}
            onChange={(event) => setInput(event.target.value)} autoComplete="off" />
          <Button type="submit" aria-label="Enviar mensagem" className="shrink-0" disabled={busy || !input.trim()}>Enviar</Button>
        </form>
        <Card className="mt-3 p-3 text-xs text-muted">Operações locais simuladas. Nada é enviado à rede e toda ação exige confirmação.</Card>
      </section>
    </div>
  );
}
