import { createHttpClient, HttpError } from '../http/createHttpClient';

describe('createHttpClient', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('mapeia 401 para credenciais inválidas e notifica a sessão', async () => {
    const onUnauthorized = jest.fn();
    jest.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ code: 'INVALID_CREDENTIALS', message: 'Acesso negado' }),
    } as Response);
    const client = createHttpClient({ baseUrl: 'https://api.example.test', onUnauthorized });

    await expect(client.get('/private')).rejects.toMatchObject({
      status: 401,
      code: 'INVALID_CREDENTIALS',
      message: 'Acesso negado',
    });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('mapeia falhas de rede', async () => {
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('offline'));
    const client = createHttpClient({ baseUrl: 'https://api.example.test' });

    await expect(client.get('/health')).rejects.toMatchObject({
      status: 0,
      code: 'NETWORK_ERROR',
    });
    expect(new HttpError(0, 'NETWORK_ERROR', 'Offline')).toBeInstanceOf(Error);
  });
});
