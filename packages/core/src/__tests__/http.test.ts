import { createHttpClient, HttpError } from '../http/createHttpClient';

describe('createHttpClient', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('aplica AuthHeader e Authorization Bearer em cada solicitação', async () => {
    const fetch = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({}),
    } as Response);
    const getToken = jest.fn().mockReturnValueOnce('first').mockReturnValueOnce('second');
    const client = createHttpClient({ baseUrl: 'https://api.example.test/', getToken });
    await client.get('/private');
    await client.get('/private');
    expect(fetch.mock.calls.map(([, options]) => options?.headers)).toEqual([
      expect.objectContaining({ AuthHeader: 'Bearer first', Authorization: 'Bearer first' }),
      expect.objectContaining({ AuthHeader: 'Bearer second', Authorization: 'Bearer second' }),
    ]);
  });

  it('tenta novamente automaticamente em falhas transitórias de GET', async () => {
    const fetch = jest
      .spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new TypeError('temporary drop'))
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ status: 'ok' }),
      } as Response);
    const client = createHttpClient({ baseUrl: 'https://api.example.test', maxGetRetries: 1 });

    await expect(client.get('/home')).resolves.toEqual({ status: 'ok' });
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('mapeia 401 para credenciais inválidas e notifica a sessão', async () => {
    const onUnauthorized = jest.fn();
    jest.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ code: 'INVALID_CREDENTIALS', message: 'CPF ou senha inválidos.' }),
    } as Response);
    const client = createHttpClient({ baseUrl: 'https://api.example.test', onUnauthorized });

    await expect(client.get('/private')).rejects.toMatchObject({
      status: 401,
      code: 'INVALID_CREDENTIALS',
      message: 'CPF ou senha inválidos.',
    });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('mapeia falhas de rede após esgotar tentativas', async () => {
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('offline'));
    const client = createHttpClient({ baseUrl: 'https://api.example.test', maxGetRetries: 0 });

    await expect(client.get('/health')).rejects.toMatchObject({
      status: 0,
      code: 'NETWORK_ERROR',
    });
    expect(new HttpError(0, 'NETWORK_ERROR', 'Offline')).toBeInstanceOf(Error);
  });
});
