/// <reference types="jest" />
import type { HttpClient } from '@dupla4/core';
import { createHttpCardsService } from '../httpService';

it('integra /cartoes, /cartoes/{id} e /cartoes/{id}/faturas-anteriores com ACL segura', async () => {
  const get = jest
    .fn()
    .mockResolvedValueOnce([null, { id: '1', bin: '123456', nome: 'Skala', tipo: 'PL' }])
    .mockResolvedValueOnce({
      id: '1',
      nomeParceiro: 'Skala Ltda',
      nomeCartao: 'Skala',
      validade: '10/29',
      status: 'Ativo',
      vencimento: '2026-10-10T00:00:00.000Z',
      limiteTotal: 2000,
      melhorDiaCompra: 20,
      limiteDisponivel: 1200,
      faturaAtual: {
        mes: '9',
        gastos: [
          { nomeEstabelecimento: 'Netflix', valor: 39.9, data: '2026-09-12T03:00:00.000Z', tipo: 'SAIDA' },
          { nomeEstabelecimento: 'Supermercado', valor: 120, data: '2026-09-15T03:00:00.000Z', tipo: 'SAIDA' },
        ],
      },
    })
    .mockResolvedValueOnce([
      { id: 'fatura-1', mes: '8', valor: 800, itens: [{ nomeEstabelecimento: 'Uber', valor: 49.9, data: '2026-09-08T03:00:00.000Z', tipo: 'SAIDA' }] },
    ]);

  const service = createHttpCardsService({ get } as unknown as HttpClient);

  const cards = await service.getCards();
  expect(cards).toHaveLength(1);
  expect(cards[0]).toMatchObject({
    id: '1',
    nomeCartao: 'Skala',
    nomeParceiro: 'Skala Ltda',
    final: '3456',
    tipo: 'PL',
    validade: '10/29',
    status: 'Ativo',
    limiteTotal: 2000,
    limiteDisponivel: 1200,
    melhorDiaCompra: 20,
    faturaAtual: 159.9,
    faturaAtualMes: '9',
  });
  expect(cards[0].faturasAnteriores).toHaveLength(1);
  await expect(service.getMovements('1')).resolves.toHaveLength(2);
  expect(get).toHaveBeenCalledWith('/cartoes');
  expect(get).toHaveBeenCalledWith('/cartoes/1');
  expect(get).toHaveBeenCalledWith('/cartoes/1/faturas-anteriores');
});

it('deriva o resumo da Home do primeiro cartão carregado', async () => {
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
          { nomeEstabelecimento: 'Netflix', valor: 39.9, data: '2026-09-12T03:00:00.000Z', tipo: 'SAIDA' },
          { nomeEstabelecimento: 'Supermercado', valor: 120, data: '2026-09-15T03:00:00.000Z', tipo: 'SAIDA' },
        ],
      },
    })
    .mockResolvedValueOnce([
      { id: 'fatura-1', mes: '8', valor: 800, itens: [{ nomeEstabelecimento: 'Uber', valor: 49.9, data: '2026-09-08T03:00:00.000Z', tipo: 'SAIDA' }] },
    ]);

  const service = createHttpCardsService({ get } as unknown as HttpClient);

  await expect(service.getHomeSummary()).resolves.toEqual({
    final: '3456',
    faturaAtual: 159.9,
    limiteDisponivel: 1200,
  });
  expect(get).toHaveBeenCalledWith('/cartoes');
  expect(get).toHaveBeenCalledWith('/cartoes/1');
  expect(get).toHaveBeenCalledWith('/cartoes/1/faturas-anteriores');
  expect(get).not.toHaveBeenCalledWith('/cards/home');
});
