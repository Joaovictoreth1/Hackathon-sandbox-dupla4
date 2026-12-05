import type { BankingService, Session } from '../contracts';
import { mapAccount, mapCard, mapEntry, mapList, mapSession } from './mappers';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export class ApiUnavailable extends Error {}

interface Options {
  baseUrl: string;
  getToken: () => string | null;
  onUnauthorized?: () => void;
  fetcher?: typeof fetch;
}

export function normalizeBaseUrl(value: string | undefined): string {
  if (!value?.trim()) return '';
  try {
    const url = new URL(value.trim());
    const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
    if ((url.protocol !== 'https:' && !(url.protocol === 'http:' && local)) ||
      url.username || url.password || url.search || url.hash) return '';
    return url.href.replace(/\/+$/, '');
  } catch {
    return '';
  }
}

export function createBankingApi({
  baseUrl, getToken, onUnauthorized, fetcher = fetch,
}: Options): BankingService & { login: (cpf: string, password: string) => Promise<Session> } {
  async function request(path: string, options: { signal?: AbortSignal; credentials?: { cpf: string; senha: string } } = {}) {
    const controller = new AbortController();
    const abort = () => controller.abort();
    options.signal?.addEventListener('abort', abort, { once: true });
    if (options.signal?.aborted) abort();
    const timer = setTimeout(abort, 10_000);
    const { credentials } = options;
    const token = credentials ? null : getToken();

    try {
      const response = await fetcher(`${baseUrl}${path}`, {
        method: credentials ? 'POST' : 'GET',
        cache: 'no-store',
        redirect: 'error',
        credentials: 'omit',
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          ...(credentials ? { 'Content-Type': 'application/json' } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        ...(credentials ? { body: JSON.stringify(credentials) } : {}),
      });
      if (response.status === 401) {
        if (token) onUnauthorized?.();
        throw new ApiError(401, credentials ? 'CPF ou senha inválidos.' : 'Sua sessão expirou. Entre novamente.');
      }
      if (!response.ok) throw new ApiError(response.status, 'Não foi possível concluir a solicitação.');
      if (response.status === 204) return null;
      const body = await response.text();
      try {
        return JSON.parse(body) as unknown;
      } catch {
        throw new ApiError(502, 'O serviço devolveu uma resposta inválida.');
      }
    } catch (error) {
      if (error instanceof ApiError || options.signal?.aborted) throw error;
      throw new ApiUnavailable('Não foi possível acessar a API neste navegador.');
    } finally {
      clearTimeout(timer);
      options.signal?.removeEventListener('abort', abort);
    }
  }

  return {
    async login(cpf, password) {
      const session = mapSession(await request('/auth/login', { credentials: { cpf: cpf.replace(/\D/g, ''), senha: password } }));
      if (!session) throw new ApiError(502, 'Não foi possível iniciar sua sessão.');
      return session;
    },
    getAccount: async (signal) => mapAccount(await request('/account', { signal })),
    getTransactions: async (signal) => mapList(await request('/account/transactions', { signal }), mapEntry),
    getCards: async (signal) => mapList(await request('/cards', { signal }), mapCard),
    getMovements: async (id, signal) => mapList(await request(`/cards/${encodeURIComponent(id)}/movements`, { signal }), mapEntry),
  };
}
