import { ArrowRight, CreditCard, Wallet } from 'lucide-react';
import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import type { ModuleProps, Session } from '../core/contracts';
import { money } from '../core/design-system/format';
import { Alert, Card, PageHeading, Skeleton } from '../core/design-system/ui';
import { useResource } from '../core/network/useResource';

export function Home({ session, service, onError }: ModuleProps & { session: Session }) {
  const readSummary = useCallback(async (signal: AbortSignal) => {
    const [account, cards] = await Promise.all([service.getAccount(signal), service.getCards(signal)]);
    return { account, cards };
  }, [service]);
  const { state, retry } = useResource(readSummary, onError);

  return (
    <>
      <PageHeading section="Visão geral" title={`Olá, ${session.user.name}`} description="Acompanhe seus produtos e organize sua vida financeira." />
      {state.status === 'loading' ? <Skeleton label="Carregando resumo da conta…" /> : null}
      {state.status === 'error' ? <Alert message={state.message} onRetry={retry} /> : null}
      {state.status === 'success' ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Link to="/conta" className="account-tile min-w-0 rounded-panel p-6 text-surface shadow-panel transition hover:brightness-110">
            <div className="mb-8 flex items-center justify-between">
              <span className="grid size-11 place-items-center rounded-xl bg-accent text-brand"><Wallet size={22} aria-hidden="true" /></span><ArrowRight size={20} aria-hidden="true" />
            </div>
            <p className="mb-1 text-sm text-white/85">{state.data.account ? 'Saldo disponível' : 'Minha conta'}</p>
            <p className="text-3xl font-extrabold wrap-anywhere tabular-nums">{state.data.account ? money(state.data.account.balance) : 'Conta indisponível'}</p>
            <p className="mt-3 text-sm text-white/85">Consultar conta e transações</p>
          </Link>
          <Link to="/cartoes" className="min-w-0 rounded-panel border border-line bg-surface p-6 shadow-panel transition hover:bg-soft/50">
            <div className="mb-8 flex items-center justify-between">
              <span className="grid size-11 place-items-center rounded-xl bg-soft text-brand"><CreditCard size={23} aria-hidden="true" /></span><ArrowRight size={20} className="text-brand" aria-hidden="true" />
            </div>
            <p className="mb-1 text-sm text-muted">Meus cartões</p>
            <p className="text-3xl font-extrabold tracking-tight">{state.data.cards.length ? `${state.data.cards.length} ${state.data.cards.length === 1 ? 'cartão' : 'cartões'}` : 'Sem cartões'}</p>
            <p className="mt-3 text-sm text-muted">Acompanhar limites e faturas</p>
          </Link>
        </div>
      ) : null}
      <Card className="mt-5">
        <h2 className="mb-2 text-lg font-bold">Acesso rápido</h2>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <Link className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand hover:underline" to="/conta">Movimentações <ArrowRight size={16} aria-hidden="true" /></Link>
          <Link className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand hover:underline" to="/cartoes">Faturas anteriores <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </Card>
    </>
  );
}
