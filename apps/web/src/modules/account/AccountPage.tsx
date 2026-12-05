import { Wallet } from 'lucide-react';
import type { AccountModuleContract, ModuleProps } from '../../core/contracts';
import { money } from '../../core/design-system/format';
import { Alert, Card, Empty, PageHeading, RecordList, Skeleton } from '../../core/design-system/ui';
import { useResource } from '../../core/network/useResource';

export default function AccountPage({ service, onError }: ModuleProps<AccountModuleContract>) {
  const account = useResource(service.getAccount, onError);
  const transactions = useResource(service.getTransactions, onError);

  return (
    <>
      <PageHeading section="Produtos" title="Minha conta" description="Consulte seu saldo, os dados da conta e as últimas movimentações." />
      {account.state.status === 'loading' ? <Skeleton label="Carregando conta…" /> : null}
      {account.state.status === 'error' ? <Alert message={account.state.message} onRetry={account.retry} /> : null}
      {account.state.status === 'success' ? (account.state.data ? (
        <Card className="account-tile border-0 p-6 text-surface shadow-panel">
          <span className="mb-4 grid size-11 place-items-center rounded-xl bg-accent text-brand"><Wallet size={22} aria-hidden="true" /></span>
          <p className="text-sm text-white/85">Saldo disponível</p>
          <p className="mt-1 text-3xl font-extrabold wrap-anywhere tabular-nums">{money(account.state.data.balance)}</p>
          <p className="mt-3 text-sm wrap-anywhere text-white/85">Agência {account.state.data.agency ?? '—'} · Conta {account.state.data.number ?? '—'}</p>
        </Card>
      ) : <Empty message="Nenhuma conta foi encontrada." />) : null}
      <Card className="mt-5">
        <h2 id="movimentacoes" className="mb-4 text-xl font-bold">Últimas movimentações</h2>
        {transactions.state.status === 'loading' ? <Skeleton label="Carregando movimentações…" /> : null}
        {transactions.state.status === 'error' ? <Alert message={transactions.state.message} onRetry={transactions.retry} /> : null}
        {transactions.state.status === 'success' ? <RecordList entries={transactions.state.data} empty="Não há movimentações para mostrar." /> : null}
      </Card>
    </>
  );
}
