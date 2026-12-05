/// <reference types="jest" />
import type { HttpClient } from '@dupla4/core';
import { createHttpAccountService } from '../httpService';

it('integra /contas, /contas/{id}/saldo e /contas/{id}/transacoes normalizando ENTRADA/SAIDA e Limite', async () => {
  const get = jest
    .fn()
    .mockResolvedValueOnce({ id: 'conta-1', numero: '123456-7', nomeTitular: 'Bruno Gomes' })
    .mockResolvedValueOnce({ saldo: 1500, Limite: 22 })
    .mockResolvedValueOnce([
      null,
      { id: 'tx-1', descricao: 'Pix Recebido - Jorge', valor: 119, data: '2026-11-12T03:00:00.000Z', tipo: 'ENTRADA' },
      { id: 'tx-2', descricao: null, valor: 50, data: null, tipo: 'SAIDA' },
    ])
    .mockResolvedValueOnce(null);

  const service = createHttpAccountService({ get } as unknown as HttpClient);

  await expect(service.getAccount()).resolves.toEqual({
    id: 'conta-1',
    nomeTitular: 'Bruno Gomes',
    agencia: '0001',
    numero: '123456-7',
    saldo: 1500,
    limiteDisponivel: 22,
  });
  await expect(service.getTransactions()).resolves.toEqual([
    { id: 'tx-1', descricao: 'Pix Recebido - Jorge', valor: 119, data: '2026-11-12T03:00:00.000Z', tipo: 'credito' },
    { id: 'tx-2', descricao: 'Movimentação', valor: 50, data: null, tipo: 'debito' },
  ]);
  await expect(service.getAccount()).resolves.toBeNull();
  expect(get).toHaveBeenCalledWith('/contas');
  expect(get).toHaveBeenCalledWith('/contas/conta-1/saldo');
  expect(get).toHaveBeenCalledWith('/contas/conta-1/transacoes');
});
