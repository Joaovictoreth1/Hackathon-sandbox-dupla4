import { ArrowDownLeft, ArrowUpRight, CircleAlert, Inbox, Landmark, LoaderCircle } from 'lucide-react';
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react';
import type { RecordEntry } from '../contracts';
import { date, money } from './format';

export function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <div className={`flex items-center gap-3 ${inverse ? 'text-surface' : 'text-brand-dark'}`}>
      <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${inverse ? 'bg-white/15 text-surface' : 'bg-brand text-surface'}`}>
        <Landmark size={22} aria-hidden="true" />
      </span>
      <span className="leading-tight">
        <span className="block text-base font-extrabold tracking-tight">Portal do Cartão</span>
        <span className={`block text-xs ${inverse ? 'text-white/75' : 'text-muted'}`}>Credsystem</span>
      </span>
    </div>
  );
}

export function Button({ kind = 'primary', busy = false, children, className = '', disabled, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: 'primary' | 'secondary'; busy?: boolean }) {
  return (
    <button type="button" {...props} aria-busy={busy} disabled={disabled || busy}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 py-2.5 font-semibold transition disabled:opacity-60 ${kind === 'primary' ? 'bg-brand text-surface hover:brightness-110' : 'bg-soft text-brand hover:brightness-95'} ${className}`}>
      {busy ? <LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

export function Input({ label, id, children, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; id: string; children?: ReactNode }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold" htmlFor={id}>{label}</label>
      <div className="relative">
        <input id={id} {...props} className={`w-full rounded-xl border border-line bg-surface px-4 py-3 placeholder:text-muted/75 ${children ? 'pr-14' : ''}`} />
        {children}
      </div>
    </div>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`min-w-0 rounded-panel border border-line bg-surface p-5 sm:p-6 ${className}`}>{children}</section>;
}

export function Skeleton({ label = 'Carregando conteúdo…' }: { label?: string }) {
  return (
    <div className="space-y-4 rounded-panel border border-line bg-surface p-6" role="status">
      <span className="sr-only">{label}</span>
      <div className="h-5 w-36 animate-pulse rounded-full bg-soft" />
      <div className="h-10 w-3/5 animate-pulse rounded-xl bg-soft" />
      <div className="h-4 w-4/5 animate-pulse rounded-full bg-soft" />
    </div>
  );
}

export function Alert({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-danger-soft p-4 text-danger">
      <p className="flex items-start gap-2 font-medium" role="alert"><CircleAlert className="mt-0.5 shrink-0" size={18} aria-hidden="true" />{message}</p>
      {onRetry ? <Button kind="secondary" onClick={onRetry}>Tentar novamente</Button> : null}
    </div>
  );
}

export function Empty({ message }: { message: string }) {
  return <div className="flex items-center gap-3 rounded-xl bg-canvas p-4 text-muted"><Inbox size={20} aria-hidden="true" />{message}</div>;
}

export function PageHeading({ section, title, description }: { section: string; title: string; description: string }) {
  return (
    <header className="mb-7">
      <p className="mb-2 text-xs font-bold tracking-widest text-positive uppercase">{section}</p>
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-2 text-base text-muted">{description}</p>
    </header>
  );
}

export function RecordList({ entries, empty }: { entries: RecordEntry[]; empty: string }) {
  if (!entries.length) return <Empty message={empty} />;
  return (
    <ul className="divide-y divide-line">
      {entries.map((entry) => {
        const credit = entry.kind === 'credit';
        const Icon = credit ? ArrowDownLeft : ArrowUpRight;
        const amount = entry.amount === null || !entry.kind ? money(entry.amount) : `${credit ? '+' : '−'} ${money(Math.abs(entry.amount))}`;
        return (
          <li key={entry.id} className="grid grid-cols-[auto_minmax(0,1fr)_minmax(0,42%)] items-center gap-3 py-3.5">
            <span className="grid size-9 place-items-center rounded-full bg-soft text-brand"><Icon size={17} aria-hidden="true" /></span>
            <span className="min-w-0 wrap-anywhere">
              <span className="block font-semibold">{entry.description}</span>
              <span className="text-sm text-muted">{date(entry.date)}{entry.installments ? ` · ${entry.installments} parcelas` : ''}</span>
            </span>
            <span className={`text-right font-bold wrap-anywhere tabular-nums ${credit ? 'text-positive' : ''}`}>{amount}</span>
          </li>
        );
      })}
    </ul>
  );
}
