import {
  Button,
  Card,
  colors,
  EmptyState,
  ErrorState,
  formatDateGroupLabel,
  formatSensitiveCurrency,
  Screen,
  ShortcutStrip,
  SkeletonState,
  spacing,
  Text,
  typography,
  useHttp,
  useResponsiveScale,
  useSessionContract,
} from '@dupla4/core';
import { setStringAsync } from 'expo-clipboard';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { createHttpAccountService } from '../api/httpService';
import { mockAccountService } from '../api/mockService';
import type { AccountService } from '../api/service';
import { useAccount } from '../hooks/useAccount';
import { useTransactions } from '../hooks/useTransactions';
import { TransactionItem } from '../components/TransactionItem';
import type { Transaction } from '../types';

type TransactionRow =
  | { kind: 'date'; key: string; label: string }
  | { kind: 'item'; key: string; transaction: Transaction };

function groupTransactionsByDate(transactions: Transaction[]): TransactionRow[] {
  const rows: TransactionRow[] = [];
  let lastGroup = '';

  for (const transaction of transactions) {
    const label = formatDateGroupLabel(transaction.data);
    if (label !== lastGroup) {
      lastGroup = label;
      rows.push({ kind: 'date', key: `date-${label}`, label });
    }
    rows.push({ kind: 'item', key: transaction.id, transaction });
  }

  return rows;
}

export function AccountScreen() {
  const http = useHttp();
  const { isDemo } = useSessionContract();
  const service = useMemo(
    () => (isDemo ? mockAccountService : createHttpAccountService(http)),
    [http, isDemo],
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
  const [balanceVisible, setBalanceVisible] = useState(true);
  const [copyFeedback, setCopyFeedback] = useState('');

  const groupedRows = useMemo(
    () =>
      transactionsState.error || transactionsState.loading
        ? []
        : groupTransactionsByDate(transactionsState.transactions),
    [transactionsState.error, transactionsState.loading, transactionsState.transactions],
  );

  if (loading && !account) return <Screen><SkeletonState label="Carregando sua conta..." /></Screen>;
  if (error && !account) return <Screen><ErrorState message={error} onRetry={refresh} /></Screen>;
  if (!account) {
    return (
      <Screen>
        <EmptyState message="Conta indisponível." />
        <Button title="Atualizar conta" onPress={refresh} variant="secondary" />
      </Screen>
    );
  }

  async function copyAccount(agency: string, number: string) {
    try {
      const copied = await setStringAsync(`Agência: ${agency} · Conta: ${number}`);
      setCopyFeedback(copied ? 'Agência e conta copiadas.' : 'Não foi possível copiar os dados da conta.');
    } catch {
      setCopyFeedback('Não foi possível copiar os dados da conta.');
    }
  }

  return (
    <Screen>
      <FlatList
        contentContainerStyle={styles.list}
        data={groupedRows}
        keyExtractor={(row) => row.key}
        renderItem={({ item }) =>
          item.kind === 'date' ? (
            <View style={styles.dateHeader}>
              <Text variant="caption" style={styles.dateHeaderText}>{item.label}</Text>
            </View>
          ) : (
            <TransactionItem transaction={item.transaction} />
          )
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Card style={styles.accountIdentity}>
              <Text variant="caption">Conta corrente</Text>
              <Text variant="title" adjustsFontSizeToFit numberOfLines={1}>
                {account.numero}
              </Text>
              <Text variant="caption" numberOfLines={1}>
                {account.nomeTitular} · Ag. {account.agencia}
              </Text>
              <Button title="Copiar agência e conta" onPress={() => void copyAccount(account.agencia, account.numero)} variant="secondary" />
              {copyFeedback ? <Text variant="caption" accessibilityLiveRegion="polite">{copyFeedback}</Text> : null}
            </Card>
            {error ? <ErrorState message={error} onRetry={refresh} /> : null}
            <Card tone="warm" style={{ padding: scale(20) }}>
              <View style={styles.balanceHeader}>
                <View style={styles.balanceCopy}>
                  <Text variant="caption" style={styles.balanceLabel}>Saldo da conta</Text>
                  <Text
                    variant="title"
                    adjustsFontSizeToFit
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    style={styles.balanceValue}
                  >
                    {formatSensitiveCurrency(account.saldo, balanceVisible)}
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={balanceVisible ? 'Ocultar saldo' : 'Mostrar saldo'}
                  onPress={() => setBalanceVisible((visible) => !visible)}
                  style={styles.eyeButton}
                >
                  <Text style={styles.eyeText}>{balanceVisible ? 'Ocultar' : 'Mostrar'}</Text>
                </Pressable>
              </View>
              {account.limiteDisponivel !== null ? (
                <View style={styles.limitRow}>
                  <Text variant="caption">Limite disponível</Text>
                  <Text style={styles.limitValue} adjustsFontSizeToFit numberOfLines={1} ellipsizeMode="tail">
                    {formatSensitiveCurrency(account.limiteDisponivel, balanceVisible)}
                  </Text>
                </View>
              ) : null}
            </Card>
            <ShortcutStrip />
            <Text variant="heading">Lançamentos</Text>
          </View>
        }
        ListEmptyComponent={
          transactionsState.error ? (
            <ErrorState message={transactionsState.error} onRetry={transactionsState.refresh} />
          ) : transactionsState.loading ? (
            <SkeletonState label="Carregando lançamentos..." />
          ) : (
            <EmptyState message="Nenhum lançamento por enquanto." />
          )
        }
        ListFooterComponent={
          <View style={styles.footer}>
            <Button
              title="Atualizar conta"
              onPress={() => {
                void refresh();
                void transactionsState.refresh();
              }}
              loading={loading}
              variant="secondary"
            />
          </View>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.md, paddingBottom: spacing.sm },
  accountIdentity: { gap: spacing.sm },
  balanceHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  balanceCopy: { flex: 1, gap: 4 },
  balanceLabel: { color: colors.text },
  balanceValue: { color: colors.text, fontSize: typography.value },
  eyeButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.surface,
  },
  eyeText: { color: colors.primaryDark, fontSize: 12, fontWeight: '700' },
  limitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  limitValue: { fontWeight: '700', color: colors.text },
  dateHeader: { paddingTop: spacing.md, paddingBottom: spacing.xs },
  dateHeaderText: { color: colors.primaryDark, fontWeight: '700' },
  list: { paddingBottom: spacing.lg },
  footer: { paddingTop: spacing.md },
});
