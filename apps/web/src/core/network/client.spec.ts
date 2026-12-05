import { describe, expect, it, vi } from 'vitest';
import { ApiError, ApiUnavailable, createBankingApi, normalizeBaseUrl } from './client';
import { mapAccount, mapCard, mapEntry, mapList } from './mappers';
import { isValidCpf, maskCpf } from '../../shell/cpf';

const baseUrl = 'https://api.example.test';

describe('autenticação', () => {
  it('valida CPF e inicia uma sessão usando o contrato oficial da API Credsystem', async () => {
    expect(maskCpf('12345678900')).toBe('123.456.789-00');
    expect(isValidCpf('529.982.247-25')).toBe(true);
    expect(isValidCpf('000.000.000-00')).toBe(false);
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ token: 'test-token' }))
      .mockResolvedValueOnce(Response.json({ nome: 'Bruno', possuiCartao: true, possuiConta: true }))
      .mockResolvedValueOnce(Response.json({ id: 'conta-1', numero: '123456-7', nomeTitular: 'Bruno Gomes' }))
      .mockResolvedValueOnce(Response.json({ saldo: 1500, Limite: 22 }));
    const api = createBankingApi({ baseUrl, getToken: () => 'test-token', fetcher });

    await expect(api.login('123.456.789-00', 'Senha@12')).resolves.toMatchObject({
      mode: 'api',
      token: 'test-token',
      user: { name: 'Bruno' },
    });
    expect(fetcher).toHaveBeenNthCalledWith(
      1,
      `${baseUrl}/login`,
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          clientId: 'cliente-id',
          clientSecret: 'cliente-secret',
          user: { cpf: '12345678900', password: 'Senha@12' },
        }),
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      }),
    );
    expect(fetcher).toHaveBeenNthCalledWith(
      2,
      `${baseUrl}/home`,
      expect.objectContaining({
        headers: expect.objectContaining({ AuthHeader: 'Bearer test-token' }),
      }),
    );
    await expect(api.getAccount()).resolves.toMatchObject({ id: 'conta-1', number: '123456-7', balance: 1500 });
    expect(fetcher).toHaveBeenNthCalledWith(
      3,
      `${baseUrl}/contas`,
      expect.objectContaining({
        headers: expect.objectContaining({ AuthHeader: 'Bearer test-token' }),
      }),
    );
    expect(fetcher).toHaveBeenNthCalledWith(
      4,
      `${baseUrl}/contas/conta-1/saldo`,
      expect.objectContaining({
        headers: expect.objectContaining({ AuthHeader: 'Bearer test-token' }),
      }),
    );
  });

  it('distingue credencial inválida de bloqueio de CORS e falha de rede', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ message: 'CPF ou senha inválidos.' }, { status: 401 }))
      .mockRejectedValueOnce(new TypeError('Failed to fetch'));
    const api = createBankingApi({ baseUrl, getToken: () => null, fetcher });

    await expect(api.login('12345678900', 'wrong')).rejects.toBeInstanceOf(ApiError);
    await expect(api.login('12345678900', 'wrong')).rejects.toBeInstanceOf(ApiUnavailable);
  });

  it('trata a interrupção durante a leitura do corpo como falha de rede', async () => {
    const response = new Response(
      new ReadableStream({
        pull(controller) {
          controller.error(new TypeError('Connection closed while reading the body'));
        },
      }),
      { status: 200 },
    );
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(response);
    const api = createBankingApi({ baseUrl, getToken: () => null, fetcher });

    await expect(api.login('12345678900', 'Senha@12')).rejects.toBeInstanceOf(ApiUnavailable);
  });

  it('mantém JSON malformado como erro de resposta, sem acionar o modo demo', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response('{invalid json}', { status: 200 }));
    const api = createBankingApi({ baseUrl, getToken: () => 'test-token', fetcher });

    await expect(api.getAccount()).rejects.toEqual(new ApiError(502, 'O serviço devolveu uma resposta inválida.'));
  });

  it('não aceita URL insegura para transmissão de credenciais', () => {
    expect(normalizeBaseUrl('http://api.example.test')).toBe('');
    expect(normalizeBaseUrl('https://api.example.test/v1/')).toBe('https://api.example.test/v1');
    expect(normalizeBaseUrl('http://localhost:3333')).toBe('http://localhost:3333');
    expect(normalizeBaseUrl('/api/')).toBe('/api');
  });
});

it('mapeia listas e campos nulos sem substituir valores financeiros por zero', () => {
  expect(mapAccount({ id: 'a1', saldo: null })).toEqual({ id: 'a1', agency: '0001', number: null, balance: null });
  expect(mapList([null, { id: 't1', valor: 0, tipo: 'ENTRADA' }], mapEntry)).toEqual([
    { id: 't1', description: 'Lançamento', amount: 0, date: null, kind: 'credit', installments: undefined },
  ]);
  expect(mapCard({ id: 'card', faturasAnteriores: [null, { id: 'i', valor: null }] })).toMatchObject({
    currentInvoice: null,
    expiry: null,
    status: null,
    invoices: [{ id: 'i', amount: null, date: null }],
  });
  expect(mapCard({ id: 'card', validade: '10/29', status: 'Ativo' })).toMatchObject({ expiry: '10/29', status: 'Ativo' });
});

it('mantém o mês da fatura separado da data, aceitando números e texto', () => {
  const card = mapCard({ id: 'card' }, undefined, [
    { id: 'a', mes: '08', data: '2026-08-15' },
    { id: 'b', mes: 10 },
    { id: 'c', mes: 'novembro' },
  ]);

  expect(card?.invoices).toMatchObject([
    { id: 'a', monthLabel: 'Agosto', date: '2026-08-15' },
    { id: 'b', monthLabel: 'Outubro', date: null },
    { id: 'c', monthLabel: 'Novembro', date: null },
  ]);
});
