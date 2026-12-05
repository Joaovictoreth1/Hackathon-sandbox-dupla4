import { Copy, Wallet } from 'lucide-react';
import { useState } from 'react';
import type { AccountModuleContract, ModuleProps } from '../../core/contracts';
import { money } from '../../core/design-system/format';
import { Alert, Button, Card, Empty, PageHeading, RecordList, ShortcutStrip, Skeleton } from '../../core/design-system/ui';
import { useResource } from '../../core/network/useResource';

export default function AccountPage({ service, onError }: ModuleProps<AccountModuleContract>) {
  const account = useResource(service.getAccount, onError);
  const transactions = useResource(service.getTransactions, onError);
  const [copyFeedback, setCopyFeedback] = useState('');
  const data = account.state.status === 'success' ? account.state.data : null;

  async function copyAccount(agency: string, number: string) {
    try {
      await navigator.clipboard.writeText(`Agência: ${agency} · Conta: ${number}`);
      setCopyFeedback('Agência e conta copiadas.');
    } catch {
      setCopyFeedback('Não foi possível copiar os dados da conta.');
    }
  }

  return (
    <>
      <PageHeading section="Produtos" title="Minha conta" description="Consulte seu saldo, os dados da conta e as últimas movimentações." />
      {account.state.status === 'loading' ? <Skeleton label="Carregando conta…" /> : null}
      {account.state.status === 'error' ? <Alert message={account.state.message} onRetry={account.retry} /> : null}
      {account.state.status === 'success' ? (data ? (
        <div className="mb-5 space-y-4">
          <Card>
            <h2 className="text-sm font-semibold">Conta corrente</h2>
            <p className="mt-1 text-lg font-bold wrap-anywhere">Agência {data.agency ?? '—'} · Conta {data.number ?? '—'}</p>
            {data.agency && data.number ? <Button kind="secondary" className="mt-3" onClick={() => {
              if (data.agency && data.number) void copyAccount(data.agency, data.number);
            }}><Copy size={18} aria-hidden="true" />Copiar agência e conta</Button> : null}
            {copyFeedback ? <p role="status" className="mt-2 text-sm text-muted">{copyFeedback}</p> : null}
          </Card>
          <Card className="account-tile border-0">
            <span className="mb-4 grid size-11 place-items-center rounded-xl bg-accent text-soft"><Wallet size={22} aria-hidden="true" /></span>
            <p className="text-sm">Saldo da conta</p>
            <p className="mt-1 text-2xl font-bold wrap-anywhere tabular-nums">{money(data.balance)}</p>
          </Card>
          <ShortcutStrip />
        </div>
      ) : <Empty message="Nenhuma conta foi encontrada." />) : null}
      <Card className="mt-5">
        <h2 id="movimentacoes" className="mb-4 text-lg font-bold">Lançamentos</h2>
        {transactions.state.status === 'loading' ? <Skeleton label="Carregando movimentações…" /> : null}
        {transactions.state.status === 'error' ? <Alert message={transactions.state.message} onRetry={transactions.retry} /> : null}
        {transactions.state.status === 'success' ? <RecordList entries={transactions.state.data} empty="Não há movimentações para mostrar." /> : null}
      </Card>
    </>
  );
}
