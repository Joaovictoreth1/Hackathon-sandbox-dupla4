/// <reference types="jest" />
import type { HttpClient } from '@dupla4/core';
import { createHttpAccountService } from '../httpService';

it('preserva saldo desconhecido e ignora linhas de transação sem identificador', async () => {
  const get = jest.fn().mockResolvedValueOnce({ id: 'a1', numero: null, saldo: null })
    .mockResolvedValueOnce([null, { id: 't1', descricao: null, valor: 0, data: null, tipo: null }])
    .mockResolvedValueOnce(null);
  const service = createHttpAccountService({ get } as unknown as HttpClient);

  await expect(service.getAccount()).resolves.toEqual({ id: 'a1', agencia: '—', numero: '—', saldo: null });
  await expect(service.getTransactions()).resolves.toEqual([
    { id: 't1', descricao: 'Movimentação', valor: 0, data: null, tipo: null },
  ]);
  await expect(service.getAccount()).resolves.toBeNull();
});
