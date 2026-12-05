import type { BankingService, RecordEntry, Session } from '../contracts';
import { mapAccount, mapCard, mapEntry, mapList, mapSession } from './mappers';

export const DEFAULT_API_BASE_URL =
  'https://hacktowncredback2026-sandbox.mxapps.io/rest/digitalbanking/v1';

const DEFAULT_CLIENT_ID = 'cliente-id';
const DEFAULT_CLIENT_SECRET = 'cliente-secret';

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
  const raw = value?.trim();
  if (!raw) return '';
  if (raw.startsWith('/')) return raw.replace(/\/+$/, '');
  try {
    const url = new URL(raw);
    const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
    if (
      (url.protocol !== 'https:' && !(url.protocol === 'http:' && local)) ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    ) {
      return '';
    }
    return url.href.replace(/\/+$/, '');
  } catch {
    return '';
  }
}

export function createBankingApi({
  baseUrl,
  getToken,
  onUnauthorized,
  fetcher = fetch,
}: Options): BankingService & { login: (cpf: string, password: string) => Promise<Session> } {
  let cachedAccountId: string | null = null;
  const cardMovementsCache = new Map<string, RecordEntry[]>();

  async function request(
    path: string,
    options: {
      signal?: AbortSignal;
      body?: unknown;
      overrideToken?: string | null;
    } = {},
  ) {
    const controller = new AbortController();
    const abort = () => controller.abort();
    options.signal?.addEventListener('abort', abort, { once: true });
    if (options.signal?.aborted) abort();
    const timer = setTimeout(abort, 10_000);
    const isPost = options.body !== undefined;
    const token = options.overrideToken !== undefined ? options.overrideToken : isPost ? null : getToken();

    try {
      const response = await fetcher(`${baseUrl}${path}`, {
        method: isPost ? 'POST' : 'GET',
        cache: 'no-store',
        redirect: 'error',
        credentials: 'omit',
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          ...(isPost ? { 'Content-Type': 'application/json' } : {}),
          ...(token
            ? {
                AuthHeader: `Bearer ${token}`,
                Authorization: `Bearer ${token}`,
              }
            : {}),
        },
        ...(isPost ? { body: JSON.stringify(options.body) } : {}),
      });
      if (response.status === 401) {
        if (token) onUnauthorized?.();
        const payload = await response.json().catch(() => null);
        const msg =
          typeof payload === 'object' && payload !== null && 'message' in payload && typeof payload.message === 'string'
            ? payload.message
            : isPost
              ? 'CPF ou senha inválidos.'
              : 'Sua sessão expirou. Entre novamente.';
        throw new ApiError(401, msg);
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
      const loginPayload = await request('/login', {
        body: {
          clientId: DEFAULT_CLIENT_ID,
          clientSecret: DEFAULT_CLIENT_SECRET,
          user: {
            cpf: cpf.replace(/\D/g, ''),
            password,
          },
        },
      });
      const initial = mapSession(loginPayload);
      if (!initial?.token) throw new ApiError(502, 'Não foi possível iniciar sua sessão.');
      const homePayload = await request('/home', { overrideToken: initial.token }).catch(() => null);
      return mapSession(loginPayload, homePayload) ?? initial;
    },
    async getAccount(signal) {
      const raw = await request('/contas', { signal });
      const base = mapAccount(raw);
      if (!base) return null;
      cachedAccountId = base.id;
      const saldoRaw = await request(`/contas/${encodeURIComponent(base.id)}/saldo`, { signal }).catch(() => null);
      return mapAccount(raw, saldoRaw);
    },
    async getTransactions(signal) {
      let accountId = cachedAccountId;
      if (!accountId) {
        const raw = await request('/contas', { signal });
        accountId = mapAccount(raw)?.id ?? null;
        cachedAccountId = accountId;
      }
      if (!accountId) return [];
      const raw = await request(`/contas/${encodeURIComponent(accountId)}/transacoes`, { signal });
      return mapList(raw, mapEntry);
    },
    async getCards(signal) {
      const rawList = await request('/cartoes', { signal });
      const items = Array.isArray(rawList) ? rawList : rawList ? [rawList] : [];
      const results = [];
      for (const item of items) {
        const base = mapCard(item);
        if (!base) continue;
        const [detail, invoices] = await Promise.all([
          request(`/cartoes/${encodeURIComponent(base.id)}`, { signal }).catch(() => null),
          request(`/cartoes/${encodeURIComponent(base.id)}/faturas-anteriores`, { signal }).catch(() => []),
        ]);
        const detailRecord =
          typeof detail === 'object' && detail !== null && !Array.isArray(detail)
            ? (detail as Record<string, unknown>)
            : {};
        const fatura =
          typeof detailRecord.faturaAtual === 'object' && detailRecord.faturaAtual !== null
            ? (detailRecord.faturaAtual as Record<string, unknown>)
            : {};
        cardMovementsCache.set(base.id, mapList(fatura.gastos, mapEntry));
        const mapped = mapCard(item, detail, invoices);
        if (mapped) results.push(mapped);
      }
      return results;
    },
    async getMovements(id, signal) {
      const cached = cardMovementsCache.get(id);
      if (cached) return cached;
      const detail = await request(`/cartoes/${encodeURIComponent(id)}`, { signal });
      const detailRecord =
        typeof detail === 'object' && detail !== null && !Array.isArray(detail)
          ? (detail as Record<string, unknown>)
          : {};
      const fatura =
        typeof detailRecord.faturaAtual === 'object' && detailRecord.faturaAtual !== null
          ? (detailRecord.faturaAtual as Record<string, unknown>)
          : {};
      const movements = mapList(fatura.gastos, mapEntry);
      cardMovementsCache.set(id, movements);
      return movements;
    },
  };
}
