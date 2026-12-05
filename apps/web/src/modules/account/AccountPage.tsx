import { Copy, Wallet } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { AccountModuleContract, ModuleProps } from '../../core/contracts';
import { money } from '../../core/design-system/format';
import { Alert, Button, Card, Empty, PageHeading, RecordList, ShortcutStrip, Skeleton } from '../../core/design-system/ui';
import { useSimulatedLedger } from '../../core/ledger/context';
import { useResource } from '../../core/network/useResource';

export default function AccountPage({ service, onError }: ModuleProps<AccountModuleContract>) {
  const account = useResource(service.getAccount, onError);
  const transactions = useResource(service.getTransactions, onError);
  const [copyFeedback, setCopyFeedback] = useState('');
  const [copySucceeded, setCopySucceeded] = useState(false);
  const data = account.state.status === 'success' ? account.state.data : null;
  const ledger = useSimulatedLedger();
  const seedAccount = ledger?.seedAccount;
  const accountBalance = data?.balance ?? null;
  const simulatedEntries = ledger?.entries ?? [];
  const entries = [
    ...simulatedEntries,
    ...(transactions.state.status === 'success' ? transactions.state.data : []),
  ];
  const displayedBalance = ledger?.balanceCents !== null && ledger?.balanceCents !== undefined
    ? ledger.balanceCents / 100
    : accountBalance;

  useEffect(() => {
    if (accountBalance !== null) seedAccount?.(accountBalance);
  }, [accountBalance, seedAccount]);

  async function copyAccount(agency: string, number: string) {
    try {
      await navigator.clipboard.writeText(`Agência: ${agency} · Conta: ${number}`);
      setCopySucceeded(true);
      setCopyFeedback('Agência e conta copiadas.');
    } catch {
      setCopySucceeded(false);
      setCopyFeedback('Não foi possível copiar os dados da conta.');
    }
  }

  return (
    <>
      <PageHeading section="Seu dinheiro" title="Minha conta" description="Veja quanto tem disponível e entenda o que entrou e saiu da sua conta." />
      {account.state.status === 'loading' ? <Skeleton label="Carregando conta…" /> : null}
      {account.state.status === 'error' ? <Alert message={account.state.message} onRetry={account.retry} /> : null}
      {account.state.status === 'success' ? (data ? (
        <div className="mb-5 grid gap-4 md:grid-cols-[1.1fr_1fr] sm:gap-5">
          <Card className="senior-mint border-transparent">
            <span className="mb-5 grid size-11 place-items-center rounded-full bg-surface text-positive"><Wallet size={22} aria-hidden="true" /></span>
            <h2 className="text-xs font-semibold tracking-[1.2px] text-muted uppercase">{ledger?.balanceCents !== null && ledger?.balanceCents !== undefined ? 'Saldo simulado neste navegador' : 'Saldo da conta'}</h2>
            <p className="mt-1 font-display text-4xl font-bold tracking-[-0.03em] wrap-anywhere tabular-nums sm:text-5xl">{ledger?.valuesVisible === false ? 'R$ ••••' : money(displayedBalance)}</p>
          </Card>
          <Card className="flex flex-col justify-center">
            <h2 className="font-display text-2xl font-bold tracking-[-0.03em]">Conta corrente</h2>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div><dt className="text-xs tracking-[1.2px] text-muted uppercase">Agência</dt><dd className="font-extrabold wrap-anywhere">{data.agency ?? '—'}</dd></div>
              <div><dt className="text-xs tracking-[1.2px] text-muted uppercase">Conta</dt><dd className="font-extrabold wrap-anywhere">{data.number ?? '—'}</dd></div>
            </dl>
            {data.agency && data.number ? <Button kind="secondary" className="mt-4 self-start" onClick={() => {
              if (data.agency && data.number) void copyAccount(data.agency, data.number);
            }}><Copy size={18} aria-hidden="true" />Copiar agência e conta</Button> : null}
            {copyFeedback ? <p role="status" className={`mt-2 text-sm font-semibold ${copySucceeded ? 'text-primary' : 'text-danger'}`}>{copySucceeded ? '✓ ' : ''}{copyFeedback}</p> : null}
            {ledger ? <Button kind="secondary" className="mt-3 self-start" onClick={() => ledger.openFlow('transfer')}>Simular transferência</Button> : null}
          </Card>
        </div>
      ) : <Empty message="Nenhuma conta foi encontrada." />) : null}
      <Card className="mt-5">
        <h2 id="movimentacoes" className="mb-4 text-xs font-semibold tracking-[1.2px] text-muted uppercase">Lançamentos</h2>
        {transactions.state.status === 'loading' && !simulatedEntries.length ? <Skeleton label="Carregando movimentações…" /> : null}
        {transactions.state.status === 'error' ? <Alert message={transactions.state.message} onRetry={transactions.retry} /> : null}
        {transactions.state.status === 'success' || simulatedEntries.length
          ? <RecordList entries={entries} empty="Não há movimentações para mostrar." />
          : null}
      </Card>
      {data ? <div className="mt-5"><ShortcutStrip cardPath="/cartoes" /></div> : null}
    </>
  );
}
