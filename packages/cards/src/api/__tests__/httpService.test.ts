/// <reference types="jest" />
import type { HttpClient } from '@dupla4/core';
import { createHttpCardsService } from '../httpService';

it('integra /cartoes, /cartoes/{id} e /cartoes/{id}/faturas-anteriores preservando nulos', async () => {
  const get = jest
    .fn()
    .mockResolvedValueOnce([null, { id: '1', bin: '123456', nome: 'Skala', tipo: 'PL' }])
    .mockResolvedValueOnce({
      id: '1',
      nomeParceiro: 'Skala Ltda',
      nomeCartao: 'Skala',
      vencimento: '2026-10-10T00:00:00.000Z',
      limiteTotal: 2000,
      melhorDiaCompra: 20,
      limiteDisponivel: 1200,
      faturaAtual: {
        mes: '9',
        gastos: [
          { nomeEstabelecimento: 'Loja Exemplo', valor: 100, data: '2026-09-10T00:00:00.000Z', tipo: 'SAIDA' },
          { nomeEstabelecimento: 'Netflix', valor: 39.9, data: '2026-09-12T03:00:00.000Z', tipo: 'SAIDA' },
        ],
      },
    })
    .mockResolvedValueOnce([{ id: 'fatura-1', mes: '8', valor: 800, itens: [] }]);

  const service = createHttpCardsService({ get } as unknown as HttpClient);

  await expect(service.getCards()).resolves.toMatchObject([
    {
      id: '1',
      nomeParceiro: 'Skala Ltda',
      bandeira: 'Skala',
      final: '3456',
      tipo: 'PL',
      limiteTotal: 2000,
      limiteDisponivel: 1200,
      melhorDiaCompra: 20,
      faturaAtual: 139.9,
      faturaAtualMes: 'Setembro',
      faturasAnteriores: [{ id: 'fatura-1', mes: 'Agosto', valor: 800 }],
    },
  ]);

  await expect(service.getMovements('1')).resolves.toMatchObject([
    { descricao: 'Loja Exemplo', valor: 100, tipo: 'debito' },
    { descricao: 'Netflix', valor: 39.9, tipo: 'debito' },
  ]);

  expect(get).toHaveBeenNthCalledWith(1, '/cartoes');
  expect(get).toHaveBeenNthCalledWith(2, '/cartoes/1');
  expect(get).toHaveBeenNthCalledWith(3, '/cartoes/1/faturas-anteriores');
});
