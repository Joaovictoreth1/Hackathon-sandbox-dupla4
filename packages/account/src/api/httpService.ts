import { mapList, readNumber, readRecord, readText } from '@dupla4/core';
import type { HttpClient } from '@dupla4/core';
import type { AccountService } from './service';
import type { Account, Transaction } from '../types';

function unwrapAccount(payload: unknown): Record<string, unknown> {
  if (Array.isArray(payload)) {
    return readRecord(payload[0]);
  }
  return readRecord(payload);
}

function mapTipo(value: unknown): 'credito' | 'debito' | null {
  if (value === 'ENTRADA' || value === 'credito') return 'credito';
  if (value === 'SAIDA' || value === 'debito') return 'debito';
  return null;
}

function mapTransaction(payload: unknown): Transaction | null {
  const dto = readRecord(payload);
  const id = readText(dto.id);
  return id
    ? {
        id,
        descricao: readText(dto.descricao) ?? 'Lançamento',
        valor: readNumber(dto.valor),
        data: readText(dto.data),
        tipo: mapTipo(dto.tipo),
      }
    : null;
}

export function createHttpAccountService(http: HttpClient): AccountService {
  let cachedAccountId: string | null = null;

  async function resolveAccountBase(): Promise<{
    id: string;
    agencia: string;
    numero: string;
    nomeTitular: string;
    inlineSaldo: number | null;
    inlineLimite: number | null;
  } | null> {
    const raw = await http.get<unknown>('/contas');
    const dto = unwrapAccount(raw);
    const id = readText(dto.id);
    if (!id) return null;
    cachedAccountId = id;
    return {
      id,
      agencia: readText(dto.agencia) ?? '0001',
      numero: readText(dto.numero) ?? '—',
      nomeTitular: readText(dto.nomeTitular) ?? '—',
      inlineSaldo: readNumber(dto.saldo),
      inlineLimite: readNumber(dto.Limite) ?? readNumber(dto.limite),
    };
  }

  return {
    getAccount: async () => {
      const base = await resolveAccountBase();
      if (!base) return null;
      const saldoRaw = await http
        .get<unknown>(`/contas/${encodeURIComponent(base.id)}/saldo`)
        .catch(() => null);
      const saldoDto = readRecord(saldoRaw);
      const account: Account = {
        id: base.id,
        agencia: base.agencia,
        numero: base.numero,
        nomeTitular: base.nomeTitular,
        saldo: readNumber(saldoDto.saldo) ?? base.inlineSaldo,
        limite: readNumber(saldoDto.Limite) ?? readNumber(saldoDto.limite) ?? base.inlineLimite,
      };
      return account;
    },
    getTransactions: async () => {
      const accountId = cachedAccountId ?? (await resolveAccountBase())?.id;
      if (!accountId) return [];
      const raw = await http.get<unknown>(`/contas/${encodeURIComponent(accountId)}/transacoes`);
      return mapList(raw, mapTransaction);
    },
  };
}
