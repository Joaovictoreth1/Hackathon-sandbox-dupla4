import * as SecureStore from 'expo-secure-store';
import { appConfig, createHttpClient, DEMO_PROFILE_ID, HttpError, HttpProvider, SessionContext } from '@dupla4/core';
import type { ProfileCredentials, SessionUser } from '@dupla4/core';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Platform } from 'react-native';
import { httpAuthService } from './httpAuthService';
import { DEMO_SESSION, registerLocal, restoreLocal, signInLocal } from './localAuthService';

const TOKEN_KEY = 'dupla4.session.token';
const USER_KEY = 'dupla4.session.user';
const LOCAL_PROFILE_KEY = 'dupla4.session.local-profile';
const localToken = (id: string) => `local-profile:${id}`;

interface AuthContextValue {
  token: string | null;
  user: SessionUser | null;
  isRestoring: boolean;
  restoreNotice: string;
  dismissRestoreNotice: () => void;
  splashComplete: boolean;
  isDemo: boolean;
  isRegisteredProfile: boolean;
  completeSplash: () => void;
  signIn: (cpf: string, password: string) => Promise<void>;
  createAccount: (input: ProfileCredentials) => Promise<void>;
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
  const [restoreNotice, setRestoreNotice] = useState('');
  const dismissRestoreNotice = useCallback(() => setRestoreNotice(''), []);
  const [splashComplete, setSplashComplete] = useState(false);
  const tokenRef = useRef(token);
  const signOutRef = useRef<() => Promise<void>>(async () => undefined);
  const isLocal = user !== null && token === localToken(user.id);
  const isDemo = token === DEMO_SESSION.token || (isLocal && user?.id === DEMO_PROFILE_ID);
  const isRegisteredProfile = isLocal && !isDemo;
  tokenRef.current = isDemo || isLocal ? null : token;

  useEffect(() => {
    let active = true;
    async function restore() {
      if (Platform.OS === 'web') return;
      const localId = await SecureStore.getItemAsync(LOCAL_PROFILE_KEY);
      if (localId) {
        const profile = await restoreLocal(localId);
        if (active && profile) {
          setUser(profile);
          setToken(localToken(profile.id));
        }
        return;
      }
      const savedToken = await SecureStore.getItemAsync(TOKEN_KEY);
      if (active && savedToken && savedToken !== DEMO_SESSION.token) {
        const savedUser = await SecureStore.getItemAsync(USER_KEY);
        if (!active) return;
        let restoredUser: SessionUser | null = null;
        try { restoredUser = savedUser ? JSON.parse(savedUser) : null; } catch { /* Invalid persisted session. */ }
        if (typeof restoredUser?.id !== 'string' || !restoredUser.id.trim() || restoredUser.id === 'restored-user') {
          setRestoreNotice('Entre novamente para recuperar o acesso à sua conta.');
          await Promise.all([SecureStore.deleteItemAsync(TOKEN_KEY), SecureStore.deleteItemAsync(USER_KEY)]);
          return;
        }
        setToken(savedToken);
        setUser(restoredUser);
      }
    }
    void restore()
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

  const startLocalSession = useCallback(async (profile: SessionUser) => {
    if (Platform.OS !== 'web') await SecureStore.setItemAsync(LOCAL_PROFILE_KEY, profile.id);
    setUser(profile);
    setToken(localToken(profile.id));
  }, []);

  const createAccount = useCallback(async (input: ProfileCredentials) => {
    await startLocalSession(await registerLocal(input));
  }, [startLocalSession]);

  const signIn = useCallback(async (cpf: string, password: string) => {
    const profile = await signInLocal(cpf, password);
    if (profile) return startLocalSession(profile);
    if (profile === null || appConfig.useMocks) throw new HttpError(401, 'INVALID_CREDENTIALS', 'CPF ou senha inválidos');
    const result = await httpAuthService.signIn(cpf, password);
    if (Platform.OS !== 'web') {
      await SecureStore.setItemAsync(USER_KEY, JSON.stringify(result.user));
      await SecureStore.setItemAsync(TOKEN_KEY, result.token);
    }
    setToken(result.token);
    setUser(result.user);
  }, [startLocalSession]);

  const signOut = useCallback(async () => {
    if (Platform.OS !== 'web') {
      await SecureStore.deleteItemAsync(LOCAL_PROFILE_KEY);
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      await SecureStore.deleteItemAsync(USER_KEY);
    }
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
      restoreNotice,
      dismissRestoreNotice,
      splashComplete,
      isDemo,
      isRegisteredProfile,
      completeSplash: () => setSplashComplete(true),
      signIn,
      createAccount,
      signOut,
      enterDemo,
    }),
    [token, user, isRestoring, restoreNotice, dismissRestoreNotice, splashComplete, isDemo, isRegisteredProfile, signIn, createAccount, signOut, enterDemo],
  );

  return (
    <SessionContext.Provider value={{ token, user, isDemo: isDemo || isRegisteredProfile, signIn, signOut }}>
      <AuthContext.Provider value={contextValue}>
        <HttpProvider client={httpClient}>{children}</HttpProvider>
      </AuthContext.Provider>
    </SessionContext.Provider>
  );
}
