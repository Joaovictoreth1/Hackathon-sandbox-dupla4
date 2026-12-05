import type { AuthService } from './service';

const DEMO_PASSWORD = '123456';
export const DEMO_SESSION: Awaited<ReturnType<AuthService['signIn']>> = {
  token: 'mock-session-token',
  user: { id: 'user-001', name: 'Bruno' },
};

export const mockAuthService: AuthService = {
  signIn: async (cpf, password) => {
    await new Promise((resolve) => setTimeout(resolve, 450));
    const cleanCpf = cpf.replace(/\D/g, '');
    if (cleanCpf.length !== 11 || password !== DEMO_PASSWORD) {
      const error = new Error('CPF ou senha inválidos.') as Error & { code: string; status: number };
      error.code = 'INVALID_CREDENTIALS';
      error.status = 401;
      throw error;
    }

    return DEMO_SESSION;
  },
};
