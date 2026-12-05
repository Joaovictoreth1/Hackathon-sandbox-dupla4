import {
  appConfig,
  Button,
  Card,
  colors,
  EmptyState,
  ErrorState,
  formatCurrency,
  LoadingState,
  Screen,
  spacing,
  Text,
  useHttp,
  useResponsiveScale,
} from '@dupla4/core';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { createHttpAccountService } from '../api/httpService';
import { mockAccountService } from '../api/mockService';
import type { AccountService } from '../api/service';
import { useAccount } from '../hooks/useAccount';
import { useTransactions } from '../hooks/useTransactions';
import { TransactionItem } from '../components/TransactionItem';

const SHORTCUTS = [
  'Pagar',
  'Cartão Digital',
  'PIX',
  'Transferir',
  'Investir',
  'Gestão do Cartão',
  'Minha Fatura',
  'Ajuda',
];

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
  const [hideBalance, setHideBalance] = useState(false);
  const scale = useResponsiveScale();

  if (loading && !account) return <Screen><LoadingState label="Carregando sua conta..." /></Screen>;
  if (error && !account) return <Screen><ErrorState message={error} onRetry={refresh} /></Screen>;
  if (!account) {
    return (
      <Screen>
        <EmptyState message="Conta indisponível." />
        <Button title="Atualizar conta" onPress={refresh} variant="secondary" />
      </Screen>
    );
  }

  return (
    <Screen>
      <FlatList
        contentContainerStyle={styles.list}
        data={transactionsState.error || transactionsState.loading ? [] : transactionsState.transactions}
        keyExtractor={(transaction) => transaction.id}
        renderItem={({ item }) => <TransactionItem transaction={item} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text variant="heading">Minha conta</Text>
            <View style={styles.accountMeta}>
              <Text variant="caption">Conta corrente</Text>
              <Text variant="title" adjustsFontSizeToFit numberOfLines={1}>{account.numero}</Text>
              {account.nomeTitular !== '—' ? (
                <Text variant="caption" numberOfLines={1}>{account.nomeTitular}</Text>
              ) : null}
            </View>
            {error ? <ErrorState message={error} onRetry={refresh} /> : null}
            <Card style={{ padding: scale(20), backgroundColor: colors.primaryLight, borderColor: colors.primaryLight }}>
              <View style={styles.balanceHeader}>
                <View style={styles.balanceCopy}>
                  <Text variant="caption" style={styles.balanceLabel}>Saldo da conta</Text>
                  <Text variant="title" adjustsFontSizeToFit numberOfLines={1}>
                    {hideBalance ? 'R$ •••••' : formatCurrency(account.saldo)}
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={hideBalance ? 'Mostrar saldo' : 'Ocultar saldo'}
                  onPress={() => setHideBalance((current) => !current)}
                  style={styles.eyeButton}
                >
                  <Text style={styles.eyeText}>{hideBalance ? 'Mostrar' : 'Ocultar'}</Text>
                </Pressable>
              </View>
              {account.limite !== null ? (
                <View style={styles.limitRow}>
                  <Text variant="caption" style={styles.balanceLabel}>Limite disponível</Text>
                  <Text style={styles.limitValue}>
                    {hideBalance ? 'R$ ••••' : formatCurrency(account.limite)}
                  </Text>
                </View>
              ) : null}
            </Card>
            <Text style={styles.sectionTitle}>Atalhos</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shortcutsRow}>
              {SHORTCUTS.map((label) => (
                <View key={label} style={styles.shortcutItem}>
                  <View style={styles.shortcutBadge}>
                    <Text style={styles.shortcutBadgeText}>{label.slice(0, 2).toUpperCase()}</Text>
                  </View>
                  <Text variant="caption" style={styles.shortcutLabel} numberOfLines={2}>{label}</Text>
                </View>
              ))}
            </ScrollView>
            <Text style={styles.sectionHeading}>Lançamentos</Text>
          </View>
        }
        ListEmptyComponent={
          transactionsState.error ? (
            <ErrorState message={transactionsState.error} onRetry={transactionsState.refresh} />
          ) : transactionsState.loading ? (
            <LoadingState label="Carregando lançamentos..." />
          ) : (
            <EmptyState message="Nenhum lançamento por enquanto." />
          )
        }
        ListFooterComponent={
          <Button title="Atualizar conta" onPress={refresh} loading={loading} variant="secondary" />
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.md },
  list: { gap: spacing.sm, paddingBottom: spacing.lg },
  accountMeta: { gap: 2 },
  balanceHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  balanceCopy: { flex: 1, gap: 4 },
  balanceLabel: { color: colors.primaryDark },
  eyeButton: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, backgroundColor: colors.surface },
  eyeText: { color: colors.primaryDark, fontSize: 13, fontWeight: '700' },
  limitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.primaryBorder,
    paddingTop: spacing.sm,
    marginTop: spacing.xs,
  },
  limitValue: { color: colors.text, fontWeight: '700' },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: colors.text },
  sectionHeading: { fontSize: 18, fontWeight: '700', color: colors.text },
  shortcutsRow: { gap: 12, paddingVertical: 4 },
  shortcutItem: { width: 72, alignItems: 'center', gap: 6 },
  shortcutBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shortcutBadgeText: { color: colors.primaryDark, fontWeight: '700', fontSize: 13 },
  shortcutLabel: { color: colors.text, textAlign: 'center', fontSize: 12 },
});
