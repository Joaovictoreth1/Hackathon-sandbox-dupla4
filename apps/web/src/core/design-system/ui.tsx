import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Barcode, CircleAlert, CircleHelp, CreditCard, Inbox, LoaderCircle, ReceiptText, Sailboat, Settings2, TrendingUp } from 'lucide-react';
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { RecordEntry } from '../contracts';
import { useSimulatedLedger } from '../ledger/context';
import type { SimulatedFlow } from '../ledger/context';
import { date, money } from './format';

export function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-primary text-on-primary">
        <Sailboat size={23} strokeWidth={2.2} aria-hidden="true" />
      </span>
      <span className="font-display text-2xl leading-none font-extrabold tracking-[-0.03em] sm:text-3xl">Senior Bank</span>
    </div>
  );
}

export function Button({ kind = 'primary', busy = false, children, className = '', disabled, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: 'primary' | 'secondary'; busy?: boolean }) {
  return (
    <button type="button" {...props} aria-busy={busy} disabled={disabled || busy}
      className={`inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[10px] border px-5 py-2.5 text-center text-sm font-extrabold transition motion-safe:active:scale-[0.98] disabled:opacity-60 ${kind === 'primary' ? 'border-primary bg-primary text-on-primary hover:brightness-95' : 'border-line bg-soft text-ink hover:border-primary'} ${className}`}>
      {busy ? <LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

export function Input({ label, id, children, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; id: string; children?: ReactNode }) {
  return (
    <div>
      <label className="mb-2 block text-xs font-semibold tracking-[1.2px] text-muted uppercase" htmlFor={id}>{label}</label>
      <div className="relative">
        <input id={id} {...props} className={`min-h-12 w-full rounded-[10px] border bg-surface px-4 text-base text-ink placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20 ${props['aria-invalid'] ? 'border-danger-border' : 'border-input-border'} ${children ? 'pr-14' : ''}`} />
        {children}
      </div>
    </div>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`bubble senior-panel min-w-0 border border-line bg-surface p-5 sm:p-7 ${className}`}>{children}</section>;
}

export function Skeleton({ label = 'Carregando conteúdo…' }: { label?: string }) {
  return (
    <div className="bubble space-y-4 border border-line bg-surface p-6" role="status">
      <span className="sr-only">{label}</span>
      <div className="h-5 w-36 animate-pulse rounded-full bg-soft" />
      <div className="h-10 w-3/5 animate-pulse rounded-xl bg-soft" />
      <div className="h-4 w-4/5 animate-pulse rounded-full bg-soft" />
    </div>
  );
}

export function Alert({ message, onRetry, compact = false }: { message: string; onRetry?: () => void; compact?: boolean }) {
  return (
    <div className={`bubble flex flex-wrap items-center justify-between gap-3 border border-danger-border bg-danger-soft text-danger ${compact ? 'px-4 py-3 text-sm' : 'p-5'}`}>
      <p className="flex items-start gap-2 font-medium" role="alert"><CircleAlert className="mt-0.5 shrink-0" size={18} aria-hidden="true" />{message}</p>
      {onRetry ? <Button kind="secondary" onClick={onRetry}>Tentar novamente</Button> : null}
    </div>
  );
}

export function Empty({ message }: { message: string }) {
  return <div className="bubble flex items-center gap-3 border border-dashed border-line bg-canvas p-5 text-sm font-semibold text-muted"><Inbox size={22} className="shrink-0 text-brand" aria-hidden="true" />{message}</div>;
}

export function vibrateShortcut() {
  if (!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) navigator.vibrate?.(20);
}

export function ShortcutStrip({ accountPath, cardPath }: { accountPath?: string; cardPath?: string }) {
  const ledger = useSimulatedLedger();
  const shortcuts = [
    { label: 'Pagar', Icon: Barcode, flow: 'pay' as const },
    { label: 'PIX', Icon: ArrowLeftRight, flow: 'pix' as const },
    { label: 'Cartão Digital', Icon: CreditCard, to: cardPath },
    { label: 'Transferir', Icon: ArrowUpRight, to: accountPath, flow: 'transfer' as const },
    { label: 'Investir', Icon: TrendingUp, flow: 'invest' as const },
    { label: 'Minha Fatura', Icon: ReceiptText, to: cardPath },
    { label: 'Gestão do Cartão', Icon: Settings2, to: cardPath },
    { label: 'Ajuda', Icon: CircleHelp, flow: 'help' as const },
  ];

  return (
    <section aria-label="Atalhos" className="bubble senior-panel border border-line bg-surface p-4 sm:p-6">
      <h2 className="mb-3 font-display text-xl font-bold tracking-[-0.03em]">Atalhos</h2>
      <ul className="grid grid-cols-4 gap-x-1 gap-y-3 sm:gap-x-3 xl:grid-cols-8">
        {shortcuts.map(({ label, Icon, to, flow }) => {
          const content = <><span className="grid size-11 place-items-center rounded-[10px] border border-line bg-soft text-primary sm:size-12"><Icon size={21} aria-hidden="true" /></span>{label}</>;
          const style = 'flex min-h-18 min-w-0 flex-col items-center gap-1.5 rounded-xl p-0.5 text-center text-[0.7rem] leading-tight font-semibold text-subtle wrap-anywhere sm:text-xs';
          const operation = flow as SimulatedFlow | undefined;
          return (
            <li className="min-w-0" key={label}>
              {to ? (
                <Link className={`${style} transition hover:bg-soft`} to={to} onClick={vibrateShortcut}>{content}</Link>
              ) : (
                <button
                  type="button"
                  className={`${style} transition hover:bg-soft`}
                  aria-haspopup="dialog"
                  onClick={() => {
                    vibrateShortcut();
                    if (operation) ledger?.openFlow(operation);
                  }}
                >
                  {content}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function PageHeading({ section, title, description }: { section: string; title: string; description: string }) {
  return (
    <header className="mb-7">
      <p className="mb-3 text-xs font-semibold tracking-[1.2px] text-muted uppercase">{section}</p>
      <h1 className="font-display text-[clamp(2.55rem,6vw,4.25rem)] leading-[0.97] font-bold tracking-[-0.03em]">{title}</h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">{description}</p>
    </header>
  );
}

export function RecordList({ entries, empty }: { entries: (RecordEntry & { dateLabel?: string | null })[]; empty: string }) {
  const ledger = useSimulatedLedger();
  if (!entries.length) return <Empty message={empty} />;
  return (
    <ul className="divide-y divide-line">
      {entries.map((entry) => {
        const credit = entry.kind === 'credit';
        const Icon = credit ? ArrowDownLeft : ArrowUpRight;
        const amount = ledger?.valuesVisible === false ? 'R$ ••••'
          : entry.amount === null || !entry.kind ? money(entry.amount) : `${credit ? '+' : '−'} ${money(Math.abs(entry.amount))}`;
        return (
          <li key={entry.id} className="grid grid-cols-[auto_minmax(0,1fr)_minmax(0,36%)] items-center gap-2 py-3.5 sm:gap-3">
            <span className={`grid size-8 place-items-center rounded-[10px] sm:size-10 ${credit ? 'bg-mint text-positive' : 'bg-soft text-primary'}`}><Icon size={17} aria-hidden="true" /></span>
            <span className="min-w-0 wrap-anywhere">
              <span className="block text-sm font-extrabold">{entry.description}</span>
              <span className="text-xs text-muted">{entry.dateLabel ?? date(entry.date)}{entry.installments ? ` · ${entry.installments} parcelas` : ''}</span>
            </span>
            <span className={`text-right text-sm font-extrabold wrap-anywhere tabular-nums ${credit ? 'text-positive' : ''}`}>{amount}</span>
          </li>
        );
      })}
    </ul>
  );
}
