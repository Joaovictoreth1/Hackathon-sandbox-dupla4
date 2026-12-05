import { mapList, readNumber, readRecord, readText } from '@dupla4/core';
import type { HttpClient } from '@dupla4/core';
import type { AccountService } from './service';
import type { Account, Transaction } from '../types';

function extractAccountRecord(payload: unknown): Record<string, unknown> {
  if (Array.isArray(payload) && payload.length > 0) {
    return readRecord(payload[0]);
  }
  return readRecord(payload);
}

function mapTransactionType(raw: unknown): Transaction['tipo'] {
  if (raw === 'ENTRADA' || raw === 'credito' || raw === 'CREDITO') return 'credito';
  if (raw === 'SAIDA' || raw === 'debito' || raw === 'DEBITO') return 'debito';
  return null;
}

function mapAccount(payload: unknown, balancePayload?: unknown): Account | null {
  const dto = extractAccountRecord(payload);
  const id = readText(dto.id);
  if (!id) return null;

  const balanceDto = readRecord(balancePayload);
  const saldo = readNumber(balanceDto.saldo) ?? readNumber(dto.saldo);
  const limiteDisponivel =
    readNumber(balanceDto.Limite) ??
    readNumber(balanceDto.limite) ??
    readNumber(dto.Limite) ??
    readNumber(dto.limite);

  return {
    id,
    nomeTitular: readText(dto.nomeTitular) ?? 'Titular',
    agencia: readText(dto.agencia) ?? '0001',
    numero: readText(dto.numero) ?? '—',
    saldo,
    limiteDisponivel,
  };
}

function mapTransaction(payload: unknown): Transaction | null {
  const dto = readRecord(payload);
  const id = readText(dto.id);
  return id
    ? {
        id,
        descricao: readText(dto.descricao) ?? 'Movimentação',
        valor: readNumber(dto.valor),
        data: readText(dto.data),
        tipo: mapTransactionType(dto.tipo),
        ...(Object.prototype.hasOwnProperty.call(dto, 'categoria')
          ? { categoria: readText(dto.categoria) }
          : {}),
      }
    : null;
}

export function createHttpAccountService(http: HttpClient): AccountService {
  let cachedAccountId: string | null = null;

  async function resolveAccountId(explicitId?: string): Promise<string | null> {
    if (explicitId) return explicitId;
    if (cachedAccountId) return cachedAccountId;
    const rawAccount = await http.get<unknown>('/contas');
    const dto = extractAccountRecord(rawAccount);
    cachedAccountId = readText(dto.id);
    return cachedAccountId;
  }

  return {
    getAccount: async () => {
      const rawAccount = await http.get<unknown>('/contas');
      const dto = extractAccountRecord(rawAccount);
      const id = readText(dto.id);
      if (!id) return null;
      cachedAccountId = id;
      const balancePayload = await http
        .get<unknown>(`/contas/${encodeURIComponent(id)}/saldo`)
        .catch(() => undefined);
      return mapAccount(rawAccount, balancePayload);
    },
    getTransactions: async (contaId?: string) => {
      const id = await resolveAccountId(contaId);
      if (!id) return [];
      const payload = await http.get<unknown>(`/contas/${encodeURIComponent(id)}/transacoes`);
      return mapList(payload, mapTransaction);
    },
  };
}
