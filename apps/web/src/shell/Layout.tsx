import { ArrowLeftRight, CreditCard, House, Info, LogOut, Sparkles, Wallet } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import type { Session } from '../core/contracts';
import { Brand } from '../core/design-system/ui';
import { useSeniorAssistant } from '../core/assistant/Provider';

const links = [
  { to: '/', label: 'Início', icon: House },
  { to: '/conta', label: 'Minha conta', icon: Wallet },
  { to: '/cartoes', label: 'Meus cartões', icon: CreditCard },
];

export function Layout({ session, notice, canUseApi, signOut, toggleMode }: {
  session: Session; notice: string; canUseApi: boolean; signOut: () => void; toggleMode: () => void;
}) {
  const assistant = useSeniorAssistant();
  return (
    <div className="mx-auto min-h-dvh max-w-[105rem] lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <a className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:m-3 focus:rounded-lg focus:bg-surface focus:p-3" href="#main-content"
        onClick={(event) => { event.preventDefault(); document.getElementById('main-content')?.focus(); }}>Pular para o conteúdo</a>
      <aside className="lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:p-4">
        <div className="senior-night flex min-h-full flex-col lg:rounded-[1.8rem_1.8rem_1.8rem_0.65rem]">
        <div className="flex items-center justify-between gap-3 px-5 py-4 sm:px-7 lg:px-6 lg:pt-8">
          <Brand />
          <button type="button" onClick={signOut} className="grid size-11 shrink-0 place-items-center rounded-full bg-white/10 hover:bg-white/20 lg:hidden" aria-label="Sair"><LogOut size={19} aria-hidden="true" /></button>
        </div>
        <nav aria-label="Menu principal" className="main-nav senior-glass mobile-safe-bottom fixed inset-x-2 bottom-1 z-10 grid grid-cols-3 gap-1 rounded-[1.35rem] border border-line p-1.5 text-ink shadow-lg lg:static lg:mx-4 lg:mt-9 lg:flex lg:flex-col lg:border-white/15 lg:bg-transparent lg:p-1 lg:text-ink lg:shadow-none">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink to={to} key={to} end={to === '/'} className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-1 text-center text-xs font-bold transition hover:bg-soft hover:text-primary lg:flex-row lg:justify-start lg:gap-3 lg:px-4 lg:text-sm">
              <Icon size={20} aria-hidden="true" />{label}
            </NavLink>
          ))}
        </nav>
        <button type="button" onClick={signOut} className="mx-4 mt-auto mb-5 hidden min-h-12 items-center gap-3 rounded-xl px-4 text-sm font-bold hover:bg-white/10 lg:flex"><LogOut size={20} aria-hidden="true" /> Sair da conta</button>
        </div>
      </aside>
      <main id="main-content" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-7xl px-4 pt-4 pb-28 outline-none sm:px-8 lg:px-10 lg:pt-8 lg:pb-10">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-line pb-3 sm:mb-7">
          <p className="text-xs font-extrabold tracking-[0.15em] text-muted uppercase">Seu painel</p>
          <div className="flex flex-wrap items-center gap-x-3">
            <span className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-extrabold ${session.mode === 'demo' ? 'bg-soft text-brand' : 'bg-mint text-positive'}`}>
              <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
              {session.mode === 'demo' ? 'Modo demonstração' : 'API real'}
            </span>
            <button type="button" aria-label="Abrir Senior IA" onClick={() => assistant?.openAssistant()}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl px-2 text-xs font-bold text-brand hover:bg-soft">
              <Sparkles size={16} aria-hidden="true" /> Senior IA
            </button>
            {canUseApi ? <button type="button" className="inline-flex min-h-11 items-center gap-1 rounded-xl px-1 text-xs font-bold text-brand hover:underline" onClick={toggleMode}><ArrowLeftRight size={15} aria-hidden="true" /> Trocar modo</button> : null}
          </div>
        </div>
        {notice ? <p role="status" className="bubble mb-5 flex items-start gap-2 bg-mint p-4 text-sm font-semibold text-positive"><Info size={18} className="shrink-0" aria-hidden="true" />{notice}</p> : null}
        <Outlet />
      </main>
    </div>
  );
}
