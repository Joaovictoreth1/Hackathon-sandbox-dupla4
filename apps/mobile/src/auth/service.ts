export interface AuthResult {
  token: string;
  user: { id: string; name: string };
}

export interface AuthService {
  signIn(cpf: string, password: string): Promise<AuthResult>;
}
