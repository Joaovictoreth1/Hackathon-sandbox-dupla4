import { CreditCard } from 'lucide-react';
import { useCallback, useState } from 'react';
import type { BankCard, CardModuleContract, ModuleProps } from '../../core/contracts';
import { date, money } from '../../core/design-system/format';
import { Alert, Card, Empty, PageHeading, RecordList, ShortcutStrip, Skeleton } from '../../core/design-system/ui';
import { useResource } from '../../core/network/useResource';

export default function CardPage({ service, onError }: ModuleProps<CardModuleContract>) {
  const { state, retry } = useResource(service.getCards, onError);
  const [selectedId, setSelectedId] = useState('');
  const cards = state.status === 'success' ? state.data : [];
  const card = cards.find((item) => item.id === selectedId) ?? cards[0];

  return (
    <>
      <PageHeading section="Produtos" title="Meus cartões" description="Veja seus limites, acompanhe as faturas e confira suas compras." />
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
  const load = useCallback((signal: AbortSignal) => service.getMovements(card.id, signal), [card.id, service]);
  const { state, retry } = useResource(load, onError);
  const used = card.totalLimit !== null && card.availableLimit !== null
    ? Math.max(0, card.totalLimit - card.availableLimit) : null;
  const usage = used !== null && card.totalLimit !== null && card.totalLimit > 0
    ? Math.min(100, (used / card.totalLimit) * 100) : null;
  const details = [
    ['Limite disponível', money(card.availableLimit)], ['Limite total', money(card.totalLimit)],
    ['Fatura atual', money(card.currentInvoice)], ['Vencimento', date(card.dueDate)],
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="account-tile min-h-52 border-0">
          <div className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-2 font-bold wrap-anywhere"><CreditCard size={24} className="shrink-0 text-accent" aria-hidden="true" />{card.brand}</span>
            <span className="rounded-sm bg-surface px-2 py-1 text-xs wrap-anywhere">{card.status ?? 'Status indisponível'}</span>
          </div>
          <p className="mt-12 text-xl font-extrabold tracking-[0.1em] wrap-anywhere">•••• •••• •••• {card.lastFour ?? '—'}</p>
          <div className="mt-2 flex justify-between gap-2 text-sm wrap-anywhere">
            <p>{card.holder ?? 'Titular indisponível'}</p><p>Validade {card.expiry ?? '—'}</p>
          </div>
        </Card>
        <Card>
          <h2 className="mb-2 text-lg font-bold">Limites e fatura</h2>
          {usage !== null ? <div className="my-3">
            <p id="limite-utilizado" className="mb-1 text-sm">Limite utilizado: {money(used)}</p>
            <div role="progressbar" aria-labelledby="limite-utilizado" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(usage)} className="h-2 overflow-hidden rounded-full bg-soft">
              <div className="h-full rounded-full bg-primary" style={{ width: `${usage}%` }} />
            </div>
          </div> : null}
          <dl className="divide-y divide-line">
            {details.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[1fr_1fr] gap-3 py-2.5">
                <dt className="text-muted">{label}</dt><dd className="text-right font-bold wrap-anywhere tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
      <ShortcutStrip />
      <Card>
        <h2 id="faturas" className="mb-4 text-xl font-bold">Faturas anteriores</h2>
        <RecordList entries={card.invoices.map((invoice) => ({ ...invoice, description: 'Fatura', dateLabel: invoice.monthLabel }))} empty="Não há faturas anteriores para mostrar." />
      </Card>
      <Card>
        <h2 className="mb-4 text-xl font-bold">Movimentações</h2>
        {state.status === 'loading' ? <Skeleton label="Carregando compras…" /> : null}
        {state.status === 'error' ? <Alert message={state.message} onRetry={retry} /> : null}
        {state.status === 'success' ? <RecordList entries={state.data} empty="Não há movimentações para este cartão." /> : null}
      </Card>
    </div>
  );
}
