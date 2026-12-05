import type { Account, BankCard, RecordEntry, Session } from '../contracts';

function record(payload: unknown): Record<string, unknown> {
  return typeof payload === 'object' && payload !== null && !Array.isArray(payload)
    ? payload as Record<string, unknown> : {};
}

function text(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function number(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

export function mapList<T>(payload: unknown, map: (row: unknown) => T | null): T[] {
  return Array.isArray(payload) ? payload.flatMap((row) => map(row) ?? []) : [];
}

export function mapSession(payload: unknown): Session | null {
  const dto = record(payload);
  const user = record(dto.user);
  const token = text(dto.token);
  return token ? {
    mode: 'api', token, user: { id: text(user.id) ?? 'session-user', name: text(user.name) ?? 'Pessoa cliente' },
  } : null;
}

export function mapAccount(payload: unknown): Account | null {
  const dto = record(payload);
  const id = text(dto.id);
  return id ? { id, agency: text(dto.agencia), number: text(dto.numero), balance: number(dto.saldo) } : null;
}

export function mapEntry(payload: unknown): RecordEntry | null {
  const dto = record(payload);
  const id = text(dto.id);
  return id ? {
    id, description: text(dto.descricao) ?? 'Movimentação', amount: number(dto.valor), date: text(dto.data),
    kind: dto.tipo === 'credito' ? 'credit' : dto.tipo === 'debito' ? 'debit' : undefined,
    installments: number(dto.parcelas) ?? undefined,
  } : null;
}

export function mapCard(payload: unknown): BankCard | null {
  const dto = record(payload);
  const id = text(dto.id);
  return id ? {
    id, holder: text(dto.nomeTitular), lastFour: text(dto.final), brand: text(dto.bandeira) ?? 'Cartão',
    totalLimit: number(dto.limiteTotal), availableLimit: number(dto.limiteDisponivel),
    dueDate: text(dto.vencimento), currentInvoice: number(dto.faturaAtual),
    invoices: mapList(dto.faturasAnteriores, (row) => {
      const invoice = record(row);
      const invoiceId = text(invoice.id);
      return invoiceId ? { id: invoiceId, date: text(invoice.data), amount: number(invoice.valor) } : null;
    }),
  } : null;
}
