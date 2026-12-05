import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Barcode, CircleAlert, CircleHelp, CreditCard, Inbox, Landmark, LoaderCircle, ReceiptText, Settings2, TrendingUp } from 'lucide-react';
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { RecordEntry } from '../contracts';
import { date, money } from './format';

export function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <div className={`flex items-center gap-3 ${inverse ? 'text-ink' : 'text-brand'}`}>
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-soft">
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
      className={`inline-flex min-h-[45px] items-center justify-center gap-2 rounded-sm px-5 py-2.5 font-semibold transition disabled:opacity-60 ${kind === 'primary' ? 'bg-primary text-ink hover:brightness-110' : 'bg-soft text-brand hover:brightness-110'} ${className}`}>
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
        <input id={id} {...props} className={`min-h-[45px] w-full rounded-sm border bg-canvas px-4 text-sm placeholder:text-muted/75 ${props['aria-invalid'] ? 'border-[var(--figma-error)]' : 'border-line'} ${children ? 'pr-14' : ''}`} />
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

export function Alert({ message, onRetry, compact = false }: { message: string; onRetry?: () => void; compact?: boolean }) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 bg-danger-soft text-danger ${compact ? 'rounded-sm p-2' : 'rounded-xl p-4'}`}>
      <p className="flex items-start gap-2 font-medium" role="alert"><CircleAlert className="mt-0.5 shrink-0" size={18} aria-hidden="true" />{message}</p>
      {onRetry ? <Button kind="secondary" onClick={onRetry}>Tentar novamente</Button> : null}
    </div>
  );
}

export function Empty({ message }: { message: string }) {
  return <div className="flex items-center gap-3 rounded-xl bg-canvas p-4 text-muted"><Inbox size={20} aria-hidden="true" />{message}</div>;
}

export function vibrateShortcut() {
  navigator.vibrate?.(20);
}

export function ShortcutStrip({ accountPath, cardPath }: { accountPath?: string; cardPath?: string }) {
  const shortcuts = [
    { label: 'Pagar', Icon: Barcode },
    { label: 'PIX', Icon: ArrowLeftRight },
    { label: 'Cartão Digital', Icon: CreditCard, to: cardPath },
    { label: 'Transferir', Icon: ArrowUpRight, to: accountPath },
    { label: 'Investir', Icon: TrendingUp },
    { label: 'Minha Fatura', Icon: ReceiptText, to: cardPath },
    { label: 'Gestão do Cartão', Icon: Settings2, to: cardPath },
    { label: 'Ajuda', Icon: CircleHelp },
  ];

  return (
    <section aria-label="Atalhos">
      <h2 className="mb-2 text-sm font-bold">Atalhos</h2>
      <ul className="flex gap-3 overflow-x-auto p-1">
        {shortcuts.map(({ label, Icon, to }) => {
          const content = <><span className="grid size-[52px] place-items-center rounded-lg bg-soft text-accent"><Icon size={22} aria-hidden="true" /></span>{label}</>;
          const style = 'flex min-h-20 flex-col items-center gap-1.5 rounded-sm text-center text-xs';
          return <li className="w-[72px] shrink-0" key={label}>{to
            ? <Link className={style} to={to} onClick={vibrateShortcut}>{content}</Link>
            : <span className={style} aria-disabled="true">{content}</span>
          }</li>;
        })}
      </ul>
    </section>
  );
}

export function PageHeading({ section, title, description }: { section: string; title: string; description: string }) {
  return (
    <header className="mb-7">
      <p className="mb-2 text-xs font-bold tracking-widest text-brand uppercase">{section}</p>
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-2 text-base text-muted">{description}</p>
    </header>
  );
}

export function RecordList({ entries, empty }: { entries: (RecordEntry & { dateLabel?: string | null })[]; empty: string }) {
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
              <span className="text-sm text-muted">{entry.dateLabel ?? date(entry.date)}{entry.installments ? ` · ${entry.installments} parcelas` : ''}</span>
            </span>
            <span className={`text-right font-bold wrap-anywhere tabular-nums ${credit ? 'text-positive' : ''}`}>{amount}</span>
          </li>
        );
      })}
    </ul>
  );
}
