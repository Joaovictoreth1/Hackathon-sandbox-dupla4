import type { AuthService } from './service';

export const mockAuthService: AuthService = {
  signIn: async (cpf, password) => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    if (cpf.replace(/\D/g, '') !== '00000000000' || password !== '123456') {
      const error = new Error('CPF ou senha inválidos.') as Error & { code: string; status: number };
      error.code = 'INVALID_CREDENTIALS';
      error.status = 401;
      throw error;
    }

    return {
      token: 'mock-session-token',
      user: { id: 'user-001', name: 'João Victor' },
    };
  },
};
