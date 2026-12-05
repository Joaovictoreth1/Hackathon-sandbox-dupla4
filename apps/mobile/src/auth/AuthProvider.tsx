import * as SecureStore from 'expo-secure-store';
import { appConfig, createHttpClient, HttpProvider, SessionContext } from '@dupla4/core';
import type { SessionUser } from '@dupla4/core';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Platform } from 'react-native';
import { httpAuthService } from './httpAuthService';
import { DEMO_SESSION, mockAuthService } from './mockAuthService';
import type { AuthResult } from './service';

const TOKEN_KEY = 'dupla4.session.token';

interface AuthContextValue {
  token: string | null;
  user: SessionUser | null;
  isRestoring: boolean;
  splashComplete: boolean;
  isDemo: boolean;
  completeSplash: () => void;
  signIn: (cpf: string, password: string) => Promise<void>;
  enterDemo: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useSession(): AuthContextValue {
  const session = useContext(AuthContext);
  if (!session) throw new Error('useSession deve ser usado dentro de AuthProvider.');
  return session;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);
  const [splashComplete, setSplashComplete] = useState(false);
  const tokenRef = useRef(token);
  const signOutRef = useRef<() => Promise<void>>(async () => undefined);
  const isDemo = token === DEMO_SESSION.token;
  tokenRef.current = isDemo ? null : token;

  useEffect(() => {
    let active = true;
    (Platform.OS === 'web' ? Promise.resolve(null) : SecureStore.getItemAsync(TOKEN_KEY))
      .then((savedToken) => {
        if (!active || !savedToken || savedToken === DEMO_SESSION.token) return;
        setToken(savedToken);
        setUser({ id: 'restored-user', name: 'Bruno' });
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setIsRestoring(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const enterDemo = useCallback(() => {
    setToken(DEMO_SESSION.token);
    setUser(DEMO_SESSION.user);
  }, []);

  const signIn = useCallback(async (cpf: string, password: string) => {
    const service = appConfig.useMocks ? mockAuthService : httpAuthService;
    const result: AuthResult = await service.signIn(cpf, password);
    if (!appConfig.useMocks && Platform.OS !== 'web') await SecureStore.setItemAsync(TOKEN_KEY, result.token);
    setToken(result.token);
    setUser(result.user);
  }, []);

  const signOut = useCallback(async () => {
    if (Platform.OS !== 'web') await SecureStore.deleteItemAsync(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);
  signOutRef.current = signOut;

  const httpClient = useMemo(
    () =>
      createHttpClient({
        baseUrl: appConfig.baseUrl,
        getToken: () => tokenRef.current,
        onUnauthorized: () => void signOutRef.current(),
      }),
    [],
  );
  const contextValue = useMemo(
    () => ({
      token,
      user,
      isRestoring,
      splashComplete,
      isDemo,
      completeSplash: () => setSplashComplete(true),
      signIn,
      signOut,
      enterDemo,
    }),
    [token, user, isRestoring, splashComplete, isDemo, signIn, signOut, enterDemo],
  );

  return (
    <SessionContext.Provider value={{ token, user, isDemo, signIn, signOut }}>
      <AuthContext.Provider value={contextValue}>
        <HttpProvider client={httpClient}>{children}</HttpProvider>
      </AuthContext.Provider>
    </SessionContext.Provider>
  );
}
