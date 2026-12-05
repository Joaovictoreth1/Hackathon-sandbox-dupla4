import { appConfig, createHttpClient, HttpError, readRecord, readText } from '@dupla4/core';
import type { AuthService } from './service';

const DEFAULT_CLIENT_ID = 'cliente-id';
const DEFAULT_CLIENT_SECRET = 'cliente-secret';

export const httpAuthService: AuthService = {
  signIn: async (cpf, password) => {
    const cleanCpf = cpf.replace(/\D/g, '');
    const response = await createHttpClient({ baseUrl: appConfig.baseUrl }).post<unknown>('/login', {
      clientId: DEFAULT_CLIENT_ID,
      clientSecret: DEFAULT_CLIENT_SECRET,
      user: {
        cpf: cleanCpf,
        password,
      },
    });
    const dto = readRecord(response);
    const dataDto = readRecord(dto.data);
    const token =
      readText(dto.token) ??
      readText(dto.access_token) ??
      readText(dto.accessToken) ??
      readText(dataDto.token) ??
      readText(dataDto.access_token) ??
      readText(dataDto.accessToken);
    if (!token) throw new HttpError(502, 'INVALID_AUTH_RESPONSE', 'Não foi possível iniciar sua sessão.');

    const authedHttp = createHttpClient({
      baseUrl: appConfig.baseUrl,
      getToken: () => token,
    });
    const homeDto = readRecord(await authedHttp.get<unknown>('/home').catch(() => null));
    const userDto = readRecord(dto.user);
    const name = readText(homeDto.nome) ?? readText(userDto.name) ?? 'Cliente';
    return {
      token,
      user: {
        id: readText(userDto.id) ?? cleanCpf,
        name,
      },
    };
  },
};
