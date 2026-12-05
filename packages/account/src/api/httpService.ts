import { mapList, readNumber, readRecord, readText } from '@dupla4/core';
import type { HttpClient } from '@dupla4/core';
import type { AccountService } from './service';
import type { Account, Transaction } from '../types';

function mapAccount(payload: unknown): Account | null {
  const dto = readRecord(payload);
  const id = readText(dto.id);
  return id ? { id, agencia: readText(dto.agencia) ?? '—', numero: readText(dto.numero) ?? '—', saldo: readNumber(dto.saldo) } : null;
}

function mapTransaction(payload: unknown): Transaction | null {
  const dto = readRecord(payload);
  const id = readText(dto.id);
  return id ? {
    id,
    descricao: readText(dto.descricao) ?? 'Movimentação',
    valor: readNumber(dto.valor),
    data: readText(dto.data),
    tipo: dto.tipo === 'credito' || dto.tipo === 'debito' ? dto.tipo : null,
  } : null;
}

export function createHttpAccountService(http: HttpClient): AccountService {
  return {
    getAccount: async () => mapAccount(await http.get<unknown>('/account')),
    getTransactions: async () => mapList(await http.get<unknown>('/account/transactions'), mapTransaction),
  };
}
