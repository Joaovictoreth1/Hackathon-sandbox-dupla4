import { describe, expect, it, vi } from 'vitest';
import { ApiError, ApiUnavailable, createBankingApi, normalizeBaseUrl } from './client';
import { mapAccount, mapCard, mapEntry, mapList } from './mappers';
import { isValidCpf, maskCpf } from '../../shell/cpf';

const baseUrl = 'https://api.example.test';

describe('autenticação', () => {
  it('valida CPF e inicia uma sessão usando credenciais sem máscara', async () => {
    expect(maskCpf('52998224725')).toBe('529.982.247-25');
    expect(isValidCpf('529.982.247-25')).toBe(true);
    expect(isValidCpf('000.000.000-00')).toBe(false);
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ token: 'test-token', user: null }))
      .mockResolvedValueOnce(Response.json({ id: 'a', saldo: 0 }));
    const api = createBankingApi({ baseUrl, getToken: () => 'test-token', fetcher });

    await expect(api.login('529.982.247-25', 'fixture')).resolves.toMatchObject({ mode: 'api', token: 'test-token' });
    expect(fetcher).toHaveBeenNthCalledWith(1, `${baseUrl}/auth/login`, expect.objectContaining({
      method: 'POST', body: JSON.stringify({ cpf: '52998224725', senha: 'fixture' }),
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    }));
    await expect(api.getAccount()).resolves.toMatchObject({ id: 'a', balance: 0 });
    expect(fetcher).toHaveBeenNthCalledWith(2, `${baseUrl}/account`, expect.objectContaining({
      headers: expect.objectContaining({ Authorization: 'Bearer test-token' }),
    }));
  });

  it('distingue credencial inválida de bloqueio de CORS e falha de rede', async () => {
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockRejectedValueOnce(new TypeError('Failed to fetch'));
    const api = createBankingApi({ baseUrl, getToken: () => null, fetcher });

    await expect(api.login('fixture', 'fixture')).rejects.toBeInstanceOf(ApiError);
    await expect(api.login('fixture', 'fixture')).rejects.toBeInstanceOf(ApiUnavailable);
  });

  it('não aceita URL insegura para transmissão de credenciais', () => {
    expect(normalizeBaseUrl('http://api.example.test')).toBe('');
    expect(normalizeBaseUrl('https://api.example.test/v1/')).toBe('https://api.example.test/v1');
    expect(normalizeBaseUrl('http://localhost:3333')).toBe('http://localhost:3333');
  });
});

it('mapeia listas e campos nulos sem substituir valores financeiros por zero', () => {
  expect(mapAccount({ id: 'a1', saldo: null })).toEqual({ id: 'a1', agency: null, number: null, balance: null });
  expect(mapList([null, { id: 't1', valor: 0 }], mapEntry)).toEqual([
    { id: 't1', description: 'Movimentação', amount: 0, date: null },
  ]);
  expect(mapCard({ id: 'card', faturasAnteriores: [null, { id: 'i', valor: null }] })).toMatchObject({
    currentInvoice: null, invoices: [{ id: 'i', amount: null, date: null }],
  });
});
