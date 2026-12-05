import { ArrowUpRight, CreditCard, Eye, EyeOff, Sparkles, Wallet } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { ModuleProps, Session } from '../core/contracts';
import { money } from '../core/design-system/format';
import { Alert, Button, ShortcutStrip, Skeleton, vibrateShortcut } from '../core/design-system/ui';
import { useSimulatedLedger } from '../core/ledger/context';
import { useSeniorAssistant } from '../core/assistant/Provider';
import { useResource } from '../core/network/useResource';

export function Home({ session, service, onError }: ModuleProps & { session: Session }) {
  const [valuesVisible, setValuesVisible] = useState(true);
  const readSummary = useCallback(async (signal: AbortSignal) => {
    const [account, cards] = await Promise.all([service.getAccount(signal), service.getCards(signal)]);
    return { account, cards };
  }, [service]);
  const { state, retry } = useResource(readSummary, onError);
  const ledger = useSimulatedLedger();
  const seedAccount = ledger?.seedAccount;
  const accountBalance = state.status === 'success' ? state.data.account?.balance ?? null : null;
  const due = state.status === 'success' ? state.data.cards[0]?.currentInvoice ?? null : null;
  const limit = state.status === 'success' ? state.data.cards[0]?.availableLimit ?? null : null;
  const assistant = useSeniorAssistant();
  const shownValues = ledger?.valuesVisible ?? valuesVisible;
  const displayedInvoice = ledger?.dueCents !== null && ledger?.dueCents !== undefined
    ? ledger.dueCents / 100
    : state.status === 'success' ? state.data.cards[0]?.currentInvoice ?? null : null;
  const displayedBalance = ledger?.balanceCents !== null && ledger?.balanceCents !== undefined
    ? ledger.balanceCents / 100
    : accountBalance;

  useEffect(() => {
    if (accountBalance !== null) seedAccount?.(accountBalance, due, limit);
  }, [accountBalance, due, limit, seedAccount]);

  return (
    <>
      <header className="bubble senior-night relative isolate mb-6 flex flex-wrap items-end justify-between gap-5 overflow-hidden p-5 sm:p-9">
        <div className="senior-orbit pointer-events-none absolute -top-18 -right-14 -z-10 size-52 opacity-35 sm:-top-34 sm:right-8 sm:size-80" aria-hidden="true" />
        <div className="min-w-0">
          <p className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-[1.2px] text-muted uppercase"><Sparkles size={15} aria-hidden="true" /> Visão geral</p>
          <h1 className="font-display text-[clamp(2.7rem,6vw,5.2rem)] leading-[0.93] font-bold tracking-[-0.03em]">Olá, {session.user.name}.</h1>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-subtle sm:text-base">Seu saldo e sua fatura, juntos para facilitar o dia.</p>
        </div>
        <Button kind="secondary" onClick={() => ledger ? ledger.toggleValuesVisible() : setValuesVisible((visible) => !visible)}>
          {shownValues ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          {shownValues ? 'Ocultar valores' : 'Mostrar valores'}
        </Button>
      </header>
      <div className="mb-5">
        <Button kind="secondary" aria-label="Abrir Senior IA" onClick={() => assistant?.openAssistant()}>
          <Sparkles size={17} aria-hidden="true" />
          <span className="text-left"><span className="block font-bold">Senior IA</span><span className="block text-xs text-muted">assistente local · funciona offline</span></span>
        </Button>
      </div>
      {state.status === 'loading' ? <Skeleton label="Carregando resumo da conta…" /> : null}
      {state.status === 'error' ? <Alert message={state.message} onRetry={retry} /> : null}
      {state.status === 'success' ? (
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
          <Link to="/conta" onClick={vibrateShortcut} className="account-tile bubble senior-warm group min-w-0 p-5 shadow-sm transition motion-safe:hover:-translate-y-1 hover:shadow-md sm:p-7">
            <div className="mb-6 flex items-center justify-between">
              <span className="grid size-11 place-items-center rounded-[10px] border border-line bg-soft text-primary"><Wallet size={22} aria-hidden="true" /></span><ArrowUpRight size={22} className="transition motion-safe:group-hover:translate-x-1" aria-hidden="true" />
            </div>
            <p className="mb-1 text-sm">{state.data.account ? ledger?.balanceCents !== null && ledger?.balanceCents !== undefined ? 'Saldo simulado' : 'Saldo' : 'Minha conta'}</p>
            <p className="font-display text-3xl font-bold wrap-anywhere tabular-nums sm:text-4xl">{state.data.account ? shownValues ? money(displayedBalance) : '•••••' : 'Conta indisponível'}</p>
            <p className="mt-3 text-sm font-semibold text-muted">Consultar conta e transações</p>
          </Link>
          <Link to="/cartoes" onClick={vibrateShortcut} className="account-tile bubble senior-mint group min-w-0 p-5 shadow-sm transition motion-safe:hover:-translate-y-1 hover:shadow-md sm:p-7">
            <div className="mb-6 flex items-center justify-between">
              <span className="grid size-11 place-items-center rounded-[10px] border border-line bg-soft text-primary"><CreditCard size={23} aria-hidden="true" /></span><ArrowUpRight size={22} className="transition motion-safe:group-hover:translate-x-1" aria-hidden="true" />
            </div>
            <p className="mb-1 text-xs font-semibold tracking-[1.2px] text-muted uppercase">{state.data.cards.length ? `Cartão Final ${state.data.cards[0].lastFour ?? '—'}` : 'Meus cartões'}</p>
            <p className="font-display text-3xl font-bold wrap-anywhere tabular-nums sm:text-4xl">{state.data.cards.length ? shownValues ? money(displayedInvoice) : '•••••' : 'Sem cartões'}</p>
            <p className="mt-3 text-sm font-semibold text-positive">{state.data.cards.length ? 'Fatura aberta · Acompanhar limites' : 'Acompanhar limites e faturas'}</p>
          </Link>
        </div>
      ) : null}
      <div className="mt-6"><ShortcutStrip accountPath="/conta" cardPath="/cartoes" /></div>
    </>
  );
}
