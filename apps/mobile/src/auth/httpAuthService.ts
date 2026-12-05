import { appConfig, createHttpClient, HttpError, readRecord, readText } from '@dupla4/core';
import type { AuthService } from './service';

export const httpAuthService: AuthService = {
  signIn: async (cpf, password) => {
    const response = await createHttpClient({ baseUrl: appConfig.baseUrl }).post<unknown>('/auth/login', {
      cpf: cpf.replace(/\D/g, ''),
      senha: password,
    });
    const dto = readRecord(response);
    const token = readText(dto.token);
    if (!token) throw new HttpError(502, 'INVALID_AUTH_RESPONSE', 'Não foi possível iniciar sua sessão.');
    const user = readRecord(dto.user);
    return { token, user: { id: readText(user.id) ?? 'session-user', name: readText(user.name) ?? 'Olá!' } };
  },
};
