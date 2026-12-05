import { LoaderCircle } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import type { Mode, Session } from '../core/contracts';
import { Brand } from '../core/design-system/ui';
import { SimulatedLedgerProvider } from '../core/ledger/Provider';
import { SeniorAssistantProvider } from '../core/assistant/Provider';
import { ApiUnavailable, createBankingApi, DEFAULT_API_BASE_URL, normalizeBaseUrl } from '../core/network/client';
import { demoBanking, demoSession } from '../core/network/demo';
import { Home } from './Home';
import { Layout } from './Layout';
import { Login } from './Login';
import { ModuleSlot } from './ModuleSlot';
import { PartnerMarks } from './PartnerMarks';

const loadAccount = () => import('../modules/account/AccountPage');
const loadCard = () => import('../modules/card/CardPage');
const configuredBaseUrl = normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL as string | undefined);
const baseUrl = configuredBaseUrl || (import.meta.env.DEV ? '/api' : DEFAULT_API_BASE_URL);
const initialMode: Mode = baseUrl && import.meta.env.VITE_USE_MOCKS !== 'true' ? 'api' : 'demo';
const fallback = 'Não foi possível acessar a API. O modo demonstração está ativo; os dados exibidos são simulados.';

export function App() {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [session, setSession] = useState<Session | null>(null);
  const [notice, setNotice] = useState('');
  const [booting, setBooting] = useState(true);
  const token = session?.token ?? null;
  const api = useMemo(() => createBankingApi({
    baseUrl,
    getToken: () => token,
    onUnauthorized: () => {
      setSession(null);
      setNotice('Sua sessão expirou. Entre novamente.');
    },
  }), [token]);

  useEffect(() => {
    const timer = window.setTimeout(() => setBooting(false), 1500);
    return () => window.clearTimeout(timer);
  }, []);

  async function login(cpf: string, password: string) {
    setNotice('');
    try {
      setSession(await api.login(cpf, password));
    } catch (error) {
      if (!(error instanceof ApiUnavailable)) throw error;
      setSession(null);
      setMode('demo');
      setNotice(fallback);
    }
  }

  const onReadError = useCallback((error: unknown) => {
    if (mode !== 'api' || !(error instanceof ApiUnavailable)) return;
    setSession((active) => active?.mode === 'api' ? demoSession : active);
    setMode('demo');
    setNotice(fallback);
  }, [mode]);

  function signOut() {
    setSession(null);
    setNotice('');
  }

  function toggleMode() {
    if (!baseUrl) return;
    signOut();
    setMode((active) => active === 'api' ? 'demo' : 'api');
  }

  if (booting) return (
    <main className="senior-night grid min-h-dvh grid-rows-[1fr_auto] place-items-center gap-8 p-8">
      <div className="screen-reveal flex flex-col items-center gap-5">
        <div className="senior-orbit size-32 sm:size-44" aria-hidden="true" />
        <Brand />
        <p role="status" className="flex items-center gap-2 text-sm text-accent">
          <LoaderCircle size={18} className="motion-safe:animate-spin" aria-hidden="true" /> Preparando seu espaço…
        </p>
      </div>
      <PartnerMarks />
    </main>
  );
  if (!session) return <Login key={mode} mode={mode} canUseApi={Boolean(baseUrl)} notice={notice}
    onLogin={login} onDemo={() => setSession(demoSession)} onModeChange={toggleMode} />;

  const service = session.mode === 'demo' ? demoBanking : api;
  return (
    <SimulatedLedgerProvider key={`${session.mode}:${session.user.id}`}>
      <SeniorAssistantProvider>
        <Routes key={session.mode}>
          <Route element={<Layout session={session} notice={notice} canUseApi={Boolean(baseUrl)} signOut={signOut} toggleMode={toggleMode} />}>
            <Route index element={<Home session={session} service={service} onError={onReadError} />} />
            <Route path="conta" element={<ModuleSlot key="account" service={service} onError={onReadError} load={loadAccount} />} />
            <Route path="cartoes" element={<ModuleSlot key="card" service={service} onError={onReadError} load={loadCard} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </SeniorAssistantProvider>
    </SimulatedLedgerProvider>
  );
}
