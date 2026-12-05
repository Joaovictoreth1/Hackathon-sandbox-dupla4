/// <reference types="jest" />
import type { HttpClient } from '@dupla4/core';
import { createHttpCardsService } from '../httpService';

it('mapeia propriedades e listas nulas sem inventar valores de fatura ou limite', async () => {
  const get = jest.fn().mockResolvedValueOnce([
    null, { id: 'a/b', vencimento: null, limiteTotal: null, faturaAtual: 0, faturasAnteriores: null },
  ]).mockResolvedValueOnce(null);
  const service = createHttpCardsService({ get } as unknown as HttpClient);

  await expect(service.getCards()).resolves.toMatchObject([
    { id: 'a/b', vencimento: null, limiteTotal: null, faturaAtual: 0, faturasAnteriores: [] },
  ]);
  await expect(service.getMovements('a/b')).resolves.toEqual([]);
  expect(get).toHaveBeenLastCalledWith('/cards/a%2Fb/movements');
});
