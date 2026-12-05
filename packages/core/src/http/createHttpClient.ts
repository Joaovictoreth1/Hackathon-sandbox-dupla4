export interface ApiError {
  status: number;
  code: string;
  message: string;
}

export class HttpError extends Error implements ApiError {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export interface HttpClient {
  get<T>(path: string): Promise<T>;
  post<T>(path: string, body?: unknown): Promise<T>;
  put<T>(path: string, body?: unknown): Promise<T>;
  delete<T>(path: string): Promise<T>;
}

interface HttpClientOptions {
  baseUrl: string;
  getToken?: () => string | null | undefined;
  onUnauthorized?: () => void;
  timeoutMs?: number;
}

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export function createHttpClient({
  baseUrl,
  getToken,
  onUnauthorized,
  timeoutMs = 10_000,
}: HttpClientOptions): HttpClient {
  async function request<T>(method: HttpMethod, path: string, body?: unknown): Promise<T> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const token = getToken?.();
      const response = await fetch(`${baseUrl.replace(/\/$/, '')}/${path.replace(/^\//, '')}`, {
        method,
        headers: {
          Accept: 'application/json',
          ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
          ...(token
            ? {
                AuthHeader: `Bearer ${token}`,
                Authorization: `Bearer ${token}`,
              }
            : {}),
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
        signal: controller.signal,
      });

      const payload = await response.json().catch(() => undefined);
      if (!response.ok) {
        if (response.status === 401) {
          onUnauthorized?.();
        }
        const code =
          response.status === 401
            ? payload?.code === 'INVALID_CREDENTIALS'
              ? 'INVALID_CREDENTIALS'
              : 'UNAUTHORIZED'
            : payload?.code ?? 'HTTP_ERROR';
        throw new HttpError(
          response.status,
          code,
          payload?.message ?? 'Não foi possível concluir a solicitação.',
        );
      }

      return payload as T;
    } catch (error) {
      if (error instanceof HttpError) {
        throw error;
      }
      throw new HttpError(0, 'NETWORK_ERROR', 'Não foi possível conectar. Verifique sua internet.');
    } finally {
      clearTimeout(timeout);
    }
  }

  return {
    get: <T>(path: string) => request<T>('GET', path),
    post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
    put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
    delete: <T>(path: string) => request<T>('DELETE', path),
  };
}
