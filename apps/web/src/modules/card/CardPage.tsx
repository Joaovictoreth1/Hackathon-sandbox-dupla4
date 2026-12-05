import { CreditCard } from 'lucide-react';
import { useCallback, useState } from 'react';
import type { BankCard, CardModuleContract, ModuleProps } from '../../core/contracts';
import { date, money } from '../../core/design-system/format';
import { Alert, Card, Empty, PageHeading, RecordList, ShortcutStrip, Skeleton } from '../../core/design-system/ui';
import { useResource } from '../../core/network/useResource';
import { useSimulatedLedger } from '../../core/ledger/context';

export default function CardPage({ service, onError }: ModuleProps<CardModuleContract>) {
  const { state, retry } = useResource(service.getCards, onError);
  const [selectedId, setSelectedId] = useState('');
  const cards = state.status === 'success' ? state.data : [];
  const card = cards.find((item) => item.id === selectedId) ?? cards[0];

  return (
    <>
      <PageHeading section="Seus pagamentos" title="Meus cartões" description="Veja o limite que ainda tem disponível e acompanhe suas compras e faturas." />
      {state.status === 'loading' ? <Skeleton label="Carregando cartões…" /> : null}
      {state.status === 'error' ? <Alert message={state.message} onRetry={retry} /> : null}
      {state.status === 'success' && !card ? <Empty message="Nenhum cartão foi encontrado." /> : null}
      {cards.length > 1 && card ? (
        <label className="mb-5 block max-w-sm font-semibold">
          Selecione o cartão
          <select className="mt-2 block min-h-12 w-full rounded-xl border border-line bg-surface px-4" value={card.id} onChange={(event) => setSelectedId(event.target.value)}>
            {cards.map((item) => <option key={item.id} value={item.id}>{item.brand} · {item.lastFour ?? 'Final indisponível'}</option>)}
          </select>
        </label>
      ) : null}
      {card ? <CardDetails key={card.id} card={card} service={service} onError={onError} /> : null}
    </>
  );
}

function CardDetails({ card, service, onError }: ModuleProps<CardModuleContract> & { card: BankCard }) {
  const ledger = useSimulatedLedger();
  const load = useCallback((signal: AbortSignal) => service.getMovements(card.id, signal), [card.id, service]);
  const { state, retry } = useResource(load, onError);
  const used = card.totalLimit !== null && card.availableLimit !== null
    ? Math.max(0, card.totalLimit - card.availableLimit) : null;
  const usage = used !== null && card.totalLimit !== null && card.totalLimit > 0
    ? Math.min(100, (used / card.totalLimit) * 100) : null;
  const raw = ledger?.cardBlocked ? 'Bloqueado' : card.status?.trim() ?? '';
  const active = /^(ativo|ativado|active)$/i.test(raw);
  const label = active ? 'Ativo' : raw;
  const moneyValue = (value: number | null) => ledger?.valuesVisible === false ? 'R$ ••••' : money(value);
  const currentInvoice = ledger?.dueCents !== null && ledger?.dueCents !== undefined
    ? ledger.dueCents / 100 : card.currentInvoice;
  const details = [
    ['Limite disponível', moneyValue(card.availableLimit)], ['Limite total', moneyValue(card.totalLimit)],
    ['Fatura atual', moneyValue(currentInvoice)], ['Vencimento', date(card.dueDate)],
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-[1.05fr_1fr] sm:gap-5">
        <Card className="senior-card-art flex min-h-52 flex-col justify-between border-transparent">
          <div className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-2 font-display text-xl font-bold tracking-[-0.03em] wrap-anywhere"><CreditCard size={24} className="shrink-0 text-primary" aria-hidden="true" />{card.brand}</span>
            {raw ? <span data-testid="card-status" className={`rounded-[8px] px-3 py-1 text-xs font-extrabold wrap-anywhere ${active ? 'bg-primary text-on-primary' : 'bg-frozen text-ink'}`}>{label}</span> : null}
          </div>
          <p className="mt-10 font-display text-xl font-bold tracking-[0.1em] wrap-anywhere tabular-nums sm:text-2xl">•••• •••• •••• {card.lastFour ?? '—'}</p>
          <div className="mt-3 flex flex-wrap justify-between gap-2 text-sm font-semibold wrap-anywhere">
            <p>{card.holder ?? 'Titular indisponível'}</p><p>Validade {card.expiry ?? '—'}</p>
          </div>
        </Card>
        <Card>
          <h2 className="mb-2 font-display text-2xl font-bold tracking-tight">Limites e fatura</h2>
          {usage !== null ? <div className="my-3">
            <p id="limite-utilizado" className="mb-2 text-sm font-semibold text-muted">Limite utilizado: {moneyValue(used)}</p>
            <div role="progressbar" aria-labelledby="limite-utilizado" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(usage)} className="h-2.5 overflow-hidden rounded-full bg-soft">
              <div className="h-full rounded-full bg-primary" style={{ width: `${usage}%` }} />
            </div>
          </div> : null}
          <dl className="divide-y divide-line text-sm">
            {details.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[1fr_1fr] gap-3 py-2.5">
                <dt className="text-xs tracking-[1.2px] text-muted uppercase">{label}</dt><dd className="text-right font-bold wrap-anywhere tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2 sm:gap-5">
        <Card>
          <h2 id="faturas" className="mb-4 font-display text-2xl font-bold tracking-tight">Faturas anteriores</h2>
          <RecordList entries={card.invoices.map((invoice) => ({ ...invoice, description: 'Fatura', dateLabel: invoice.monthLabel }))} empty="Não há faturas anteriores para mostrar." />
        </Card>
        <Card>
          <h2 className="mb-4 font-display text-2xl font-bold tracking-tight">Movimentações</h2>
          {state.status === 'loading' ? <Skeleton label="Carregando compras…" /> : null}
          {state.status === 'error' ? <Alert message={state.message} onRetry={retry} /> : null}
          {state.status === 'success' ? <RecordList entries={state.data} empty="Não há movimentações para este cartão." /> : null}
        </Card>
      </div>
      <ShortcutStrip />
    </div>
  );
}
