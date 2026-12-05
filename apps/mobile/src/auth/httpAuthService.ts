import { appConfig, createHttpClient, HttpError, readRecord, readText } from '@dupla4/core';
import type { AuthService } from './service';

export const httpAuthService: AuthService = {
  signIn: async (cpf, password) => {
    const cleanCpf = cpf.replace(/\D/g, '');
    const response = await createHttpClient({ baseUrl: appConfig.baseUrl }).post<unknown>('/login', {
      clientId: appConfig.clientId,
      clientSecret: appConfig.clientSecret,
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

    const userDto = readRecord(dto.user);
    let name = readText(userDto.name) ?? readText(userDto.nome);

    if (!name) {
      const authedHttp = createHttpClient({
        baseUrl: appConfig.baseUrl,
        getToken: () => token,
      });
      const homeResponse = await authedHttp.get<unknown>('/home').catch(() => undefined);
      const homeDto = readRecord(homeResponse);
      name = readText(homeDto.nome);
    }

    return {
      token,
      user: {
        id: readText(userDto.id) ?? cleanCpf,
        name: name ?? 'Cliente',
      },
    };
  },
};
