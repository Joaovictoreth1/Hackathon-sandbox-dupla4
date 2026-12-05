import { ArrowRight, CreditCard, Eye, EyeOff, Wallet } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import type { ModuleProps, Session } from '../core/contracts';
import { money } from '../core/design-system/format';
import { Alert, Button, ShortcutStrip, Skeleton, vibrateShortcut } from '../core/design-system/ui';
import { useResource } from '../core/network/useResource';

export function Home({ session, service, onError }: ModuleProps & { session: Session }) {
  const [valuesVisible, setValuesVisible] = useState(true);
  const readSummary = useCallback(async (signal: AbortSignal) => {
    const [account, cards] = await Promise.all([service.getAccount(signal), service.getCards(signal)]);
    return { account, cards };
  }, [service]);
  const { state, retry } = useResource(readSummary, onError);

  return (
    <>
      <header className="account-tile mb-6 flex flex-wrap items-center justify-between gap-3 rounded-panel p-6 text-accent">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold">Olá, {session.user.name}</h1>
          <p className="mt-1">Que bom te ver por aqui.</p>
        </div>
        <Button kind="secondary" onClick={() => setValuesVisible((visible) => !visible)}>
          {valuesVisible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          {valuesVisible ? 'Ocultar valores' : 'Mostrar valores'}
        </Button>
      </header>
      <div className="mb-6"><ShortcutStrip accountPath="/conta" cardPath="/cartoes" /></div>
      {state.status === 'loading' ? <Skeleton label="Carregando resumo da conta…" /> : null}
      {state.status === 'error' ? <Alert message={state.message} onRetry={retry} /> : null}
      {state.status === 'success' ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Link to="/conta" onClick={vibrateShortcut} className="account-tile min-w-0 rounded-panel p-6 transition hover:brightness-110">
            <div className="mb-8 flex items-center justify-between">
              <span className="grid size-11 place-items-center rounded-xl bg-accent text-soft"><Wallet size={22} aria-hidden="true" /></span><ArrowRight size={20} aria-hidden="true" />
            </div>
            <p className="mb-1 text-sm">{state.data.account ? 'Saldo' : 'Minha conta'}</p>
            <p className="text-2xl font-bold wrap-anywhere tabular-nums">{state.data.account ? valuesVisible ? money(state.data.account.balance) : '•••••' : 'Conta indisponível'}</p>
            <p className="mt-3 text-sm text-white/85">Consultar conta e transações</p>
          </Link>
          <Link to="/cartoes" onClick={vibrateShortcut} className="account-tile min-w-0 rounded-panel p-6 transition hover:brightness-110">
            <div className="mb-8 flex items-center justify-between">
              <span className="grid size-11 place-items-center rounded-xl bg-soft text-brand"><CreditCard size={23} aria-hidden="true" /></span><ArrowRight size={20} className="text-brand" aria-hidden="true" />
            </div>
            <p className="mb-1 text-sm">{state.data.cards.length ? `Cartão Final ${state.data.cards[0].lastFour ?? '—'}` : 'Meus cartões'}</p>
            <p className="text-2xl font-bold wrap-anywhere tabular-nums">{state.data.cards.length ? valuesVisible ? money(state.data.cards[0].currentInvoice) : '•••••' : 'Sem cartões'}</p>
            {state.data.cards.length ? <p className="text-sm">Fatura aberta</p> : null}
            <p className="mt-3 text-sm text-muted">Acompanhar limites e faturas</p>
          </Link>
        </div>
      ) : null}
    </>
  );
}
