/// <reference types="jest" />
import type { HttpClient } from '@dupla4/core';
import { createHttpAccountService } from '../httpService';

it('integra /contas, /contas/{id}/saldo e /contas/{id}/transacoes preservando nulos', async () => {
  const get = jest
    .fn()
    .mockResolvedValueOnce({ id: 'conta-1', numero: '123456-7', nomeTitular: 'Bruno Gomes' })
    .mockResolvedValueOnce({ saldo: 1500, Limite: 22 })
    .mockResolvedValueOnce([
      null,
      { id: 't1', descricao: 'Pix Recebido - Jorge', valor: 119, data: '2026-11-12T03:00:00.000Z', tipo: 'ENTRADA' },
      { id: 't2', descricao: null, valor: 0, data: null, tipo: 'SAIDA' },
    ])
    .mockResolvedValueOnce(null);
  const service = createHttpAccountService({ get } as unknown as HttpClient);

  await expect(service.getAccount()).resolves.toEqual({
    id: 'conta-1',
    agencia: '0001',
    numero: '123456-7',
    nomeTitular: 'Bruno Gomes',
    saldo: 1500,
    limite: 22,
  });
  await expect(service.getTransactions()).resolves.toEqual([
    { id: 't1', descricao: 'Pix Recebido - Jorge', valor: 119, data: '2026-11-12T03:00:00.000Z', tipo: 'credito' },
    { id: 't2', descricao: 'Lançamento', valor: 0, data: null, tipo: 'debito' },
  ]);
  await expect(service.getAccount()).resolves.toBeNull();
  expect(get).toHaveBeenNthCalledWith(1, '/contas');
  expect(get).toHaveBeenNthCalledWith(2, '/contas/conta-1/saldo');
  expect(get).toHaveBeenNthCalledWith(3, '/contas/conta-1/transacoes');
});
