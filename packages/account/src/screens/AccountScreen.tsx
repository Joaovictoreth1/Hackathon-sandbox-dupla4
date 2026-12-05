import {
  appConfig,
  Button,
  Card,
  EmptyState,
  ErrorState,
  formatCurrency,
  ListItem,
  LoadingState,
  Screen,
  Text,
  useHttp,
  useResponsiveScale,
} from '@dupla4/core';
import { useMemo } from 'react';
import { createHttpAccountService } from '../api/httpService';
import { mockAccountService } from '../api/mockService';
import type { AccountService } from '../api/service';
import { useAccount } from '../hooks/useAccount';
import { useTransactions } from '../hooks/useTransactions';
import { TransactionItem } from '../components/TransactionItem';

export function AccountScreen() {
  const http = useHttp();
  const service = useMemo(
    () => (appConfig.useMocks ? mockAccountService : createHttpAccountService(http)),
    [http],
  );
  return <AccountView service={service} />;
}

export function StandaloneHarness() {
  return <AccountView service={mockAccountService} />;
}

function AccountView({ service }: { service: AccountService }) {
  const { account, loading, error, refresh } = useAccount(service);
  const transactionsState = useTransactions(service);
  const scale = useResponsiveScale();

  if (loading && !account) return <Screen><LoadingState label="Carregando sua conta..." /></Screen>;
  if (error && !account) return <Screen><ErrorState message={error} onRetry={refresh} /></Screen>;
  if (!account) return <Screen><EmptyState message="Conta indisponível." /></Screen>;

  return (
    <Screen scroll>
      <Text variant="title">Minha conta</Text>
      <Card style={{ padding: scale(20) }}>
        <Text variant="caption">Saldo disponível</Text>
        <Text variant="title">{formatCurrency(account.saldo)}</Text>
        <Text variant="caption">Agência {account.agencia} · Conta {account.numero}</Text>
        <Text variant="caption">Identificador: {account.id}</Text>
      </Card>
      <Text variant="heading">Atalhos</Text>
      <Card>
        <ListItem title="Fazer um Pix" subtitle="Transferência instantânea" />
        <ListItem title="Pagar contas" subtitle="Boletos e convênios" />
        <ListItem title="Transferir" subtitle="Entre suas contas" />
      </Card>
      <Text variant="heading">Últimas movimentações</Text>
      {transactionsState.error ? (
        <ErrorState message={transactionsState.error} onRetry={transactionsState.refresh} />
      ) : transactionsState.loading ? (
        <LoadingState label="Carregando movimentações..." />
      ) : transactionsState.transactions.length ? (
        <Card>
          {transactionsState.transactions.map((transaction) => (
            <TransactionItem key={transaction.id} transaction={transaction} />
          ))}
        </Card>
      ) : (
        <EmptyState message="Nenhuma movimentação por enquanto." />
      )}
      <Button title="Atualizar conta" onPress={refresh} variant="secondary" />
    </Screen>
  );
}
