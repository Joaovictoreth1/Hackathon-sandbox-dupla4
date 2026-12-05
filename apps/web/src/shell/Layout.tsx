import { CreditCard, House, LogOut, Wallet } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import type { Session } from '../core/contracts';
import { Brand } from '../core/design-system/ui';

const links = [
  { to: '/', label: 'Início', icon: House },
  { to: '/conta', label: 'Minha conta', icon: Wallet },
  { to: '/cartoes', label: 'Meus cartões', icon: CreditCard },
];

export function Layout({ session, notice, canUseApi, signOut, toggleMode }: {
  session: Session; notice: string; canUseApi: boolean; signOut: () => void; toggleMode: () => void;
}) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <a className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:m-3 focus:rounded-lg focus:bg-surface focus:p-3" href="#main-content"
        onClick={(event) => { event.preventDefault(); document.getElementById('main-content')?.focus(); }}>Pular para o conteúdo</a>
      <aside className="border-line bg-surface lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:border-r">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-7 lg:border-b-0 lg:px-6 lg:pt-8">
          <Brand />
          <button type="button" onClick={signOut} className="grid size-11 shrink-0 place-items-center rounded-xl bg-soft text-brand lg:hidden" aria-label="Sair"><LogOut size={19} aria-hidden="true" /></button>
        </div>
        <nav aria-label="Menu principal" className="main-nav mobile-safe-bottom fixed inset-x-0 bottom-0 z-10 grid grid-cols-3 gap-1 border-t border-line bg-surface px-2 pt-2 lg:static lg:mt-7 lg:flex lg:flex-col lg:gap-2 lg:border-0 lg:px-4">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink to={to} key={to} end={to === '/'} className="flex min-h-13 flex-col items-center justify-center gap-1 rounded-xl px-1 text-center text-xs text-muted hover:bg-canvas lg:flex-row lg:justify-start lg:gap-3 lg:px-4 lg:text-sm">
              <Icon size={20} aria-hidden="true" />{label}
            </NavLink>
          ))}
        </nav>
        <button type="button" onClick={signOut} className="mx-4 mt-auto mb-5 hidden min-h-12 items-center gap-3 rounded-xl px-4 font-medium text-muted hover:bg-canvas lg:flex"><LogOut size={20} aria-hidden="true" /> Sair da conta</button>
      </aside>
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-6xl px-4 pt-5 pb-28 outline-none sm:px-8 lg:px-12 lg:pt-8 lg:pb-10">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
          <p className="text-sm font-semibold text-muted">Digital Banking</p>
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-soft px-3 py-1 text-xs font-bold text-brand">{session.mode === 'demo' ? 'Modo demonstração' : 'API real'}</span>
            {canUseApi ? <button type="button" className="min-h-10 text-sm font-semibold text-brand underline" onClick={toggleMode}>Trocar modo</button> : null}
          </div>
        </div>
        {notice ? <p role="status" className="mb-5 rounded-xl bg-soft p-4 text-sm font-medium text-brand">{notice}</p> : null}
        <Outlet />
      </main>
    </div>
  );
}
