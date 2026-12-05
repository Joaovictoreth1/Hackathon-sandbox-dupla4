import type { Account, BankCard, RecordEntry, Session } from '../contracts';

const MONTH_NAMES: Record<string, string> = {
  '1': 'Janeiro',
  '2': 'Fevereiro',
  '3': 'Março',
  '4': 'Abril',
  '5': 'Maio',
  '6': 'Junho',
  '7': 'Julho',
  '8': 'Agosto',
  '9': 'Setembro',
  '10': 'Outubro',
  '11': 'Novembro',
  '12': 'Dezembro',
};

function record(payload: unknown): Record<string, unknown> {
  return typeof payload === 'object' && payload !== null && !Array.isArray(payload)
    ? (payload as Record<string, unknown>)
    : {};
}

function text(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function number(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function formatMonth(mes: unknown): string | null {
  const value = text(mes) ?? number(mes);
  if (value === null) return null;
  return MONTH_NAMES[String(Number(value))]
    ?? Object.values(MONTH_NAMES).find((name) => name.toLowerCase() === String(value).toLowerCase())
    ?? null;
}

export function mapList<T>(payload: unknown, map: (row: unknown, index: number) => T | null): T[] {
  return Array.isArray(payload) ? payload.flatMap((row, index) => map(row, index) ?? []) : [];
}

export function mapSession(payload: unknown, homePayload?: unknown): Session | null {
  const dto = record(payload);
  const data = record(dto.data);
  const user = record(dto.user);
  const home = record(homePayload);
  const token =
    text(dto.token) ??
    text(dto.access_token) ??
    text(dto.accessToken) ??
    text(data.token) ??
    text(data.access_token) ??
    text(data.accessToken);
  if (!token) return null;
  return {
    mode: 'api',
    token,
    user: {
      id: text(user.id) ?? 'session-user',
      name: text(home.nome) ?? text(user.name) ?? 'Cliente',
    },
  };
}

export function mapAccount(payload: unknown, saldoPayload?: unknown): Account | null {
  const dto = Array.isArray(payload) ? record(payload[0]) : record(payload);
  const saldoDto = record(saldoPayload);
  const id = text(dto.id);
  return id
    ? {
        id,
        agency: text(dto.agencia) ?? '0001',
        number: text(dto.numero),
        balance: number(saldoDto.saldo) ?? number(dto.saldo),
      }
    : null;
}

export function mapEntry(payload: unknown, index = 0): RecordEntry | null {
  const dto = record(payload);
  const description = text(dto.nomeEstabelecimento) ?? text(dto.descricao);
  const date = text(dto.data);
  const id = text(dto.id) ?? (description || date ? `entry-${index}-${description ?? ''}-${date ?? ''}` : null);
  const tipo = dto.tipo;
  const kind =
    tipo === 'ENTRADA' || tipo === 'credito'
      ? 'credit'
      : tipo === 'SAIDA' || tipo === 'debito'
        ? 'debit'
        : undefined;
  return id
    ? {
        id,
        description: description ?? 'Lançamento',
        amount: number(dto.valor),
        date,
        kind,
        installments: number(dto.parcelas) ?? undefined,
      }
    : null;
}

export function mapCard(
  payload: unknown,
  detailPayload?: unknown,
  invoicesPayload?: unknown,
): BankCard | null {
  const summary = record(payload);
  const detail = record(detailPayload);
  const id = text(summary.id) ?? text(detail.id);
  if (!id) return null;

  const bin = text(summary.bin) ?? text(detail.bin);
  const faturaObj = record(detail.faturaAtual);
  const gastos = mapList(faturaObj.gastos, mapEntry);
  const directFatura = number(detail.faturaAtual) ?? number(summary.faturaAtual);
  const computedFatura =
    directFatura !== null
      ? directFatura
      : gastos.length
        ? gastos.reduce((acc, item) => acc + (item.amount ?? 0), 0)
        : null;

  const rawInvoices = invoicesPayload ?? detail.faturasAnteriores ?? summary.faturasAnteriores;

  return {
    id,
    holder: text(detail.nomeTitular) ?? text(summary.nomeTitular),
    lastFour: text(detail.final) ?? text(summary.final) ?? (bin ? bin.slice(-4) : null),
    brand: text(detail.bandeira) ?? text(summary.bandeira) ?? text(detail.nomeCartao) ?? text(summary.nome) ?? 'Cartão',
    expiry: text(detail.validade) ?? text(summary.validade),
    status: text(detail.status) ?? text(summary.status),
    totalLimit: number(detail.limiteTotal) ?? number(summary.limiteTotal),
    availableLimit: number(detail.limiteDisponivel) ?? number(summary.limiteDisponivel),
    dueDate: text(detail.vencimento) ?? text(summary.vencimento),
    currentInvoice: computedFatura,
    invoices: mapList(rawInvoices, (row) => {
      const invoice = record(row);
      const invoiceId = text(invoice.id);
      return invoiceId
        ? {
            id: invoiceId,
            date: text(invoice.data),
            monthLabel: formatMonth(invoice.mes),
            amount: number(invoice.valor),
          }
        : null;
    }),
  };
}
