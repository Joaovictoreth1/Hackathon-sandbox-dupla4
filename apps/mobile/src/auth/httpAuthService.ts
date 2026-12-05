import { createHttpClient } from '@dupla4/core';
import { appConfig } from '@dupla4/core';
import type { AuthService, AuthResult } from './service';

export const httpAuthService: AuthService = {
  signIn: (cpf, password) =>
    createHttpClient({ baseUrl: appConfig.baseUrl }).post<AuthResult>('/auth/login', {
      cpf: cpf.replace(/\D/g, ''),
      senha: password,
    }),
};
