import { createContext, useContext } from 'react';
import type { HttpClient } from './http/createHttpClient';

export interface SessionUser {
  id: string;
  name: string;
}

export interface SessionValue {
  token: string | null;
  user: SessionUser | null;
  isDemo: boolean;
  signIn: (cpf: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export const SessionContext = createContext<SessionValue | null>(null);
const HttpContext = createContext<HttpClient | null>(null);

export function HttpProvider({
  client,
  children,
}: {
  client: HttpClient;
  children: React.ReactNode;
}) {
  return <HttpContext.Provider value={client}>{children}</HttpContext.Provider>;
}

export function useSessionContract(): SessionValue {
  const session = useContext(SessionContext);
  if (!session) {
    throw new Error('useSessionContract deve ser usado dentro de SessionContext.');
  }
  return session;
}

export function useHttp(): HttpClient {
  const client = useContext(HttpContext);
  if (!client) {
    throw new Error('useHttp deve ser usado dentro de HttpProvider.');
  }
  return client;
}
