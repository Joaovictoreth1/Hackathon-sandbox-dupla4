import {
  appConfig,
  AmountText,
  BottomTabBar,
  Card,
  EmptyState,
  ErrorState,
  Icon,
  LoadingState,
  Screen,
  ScreenHeader,
  SessionContext,
  SkeletonState,
  ShortcutBar,
  Text,
  TransactionList,
  useHttp,
  useLedger,
  useResponsiveScale,
  useTheme,
  useValueVisibility,
  ValueVisibilityProvider,
} from '@dupla4/core';
import type { ModuleNavigationProps } from '@dupla4/core';
import { setStringAsync } from 'expo-clipboard';
import { useContext, useMemo, useState } from 'react';
import type React from 'react';
import {
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { createHttpAccountService } from '../api/httpService';
import { mockAccountService } from '../api/mockService';
import type { AccountService } from '../api/service';
import { useAccount } from '../hooks/useAccount';
import { useTransactions } from '../hooks/useTransactions';

export function AccountScreen({ onBack, onTab }: ModuleNavigationProps) {
  const http = useHttp();
  const isDemo = useContext(SessionContext)?.isDemo;
  const service = useMemo(
    () => (isDemo || appConfig.useMocks ? mockAccountService : createHttpAccountService(http)),
    [http, isDemo],
  );
  return <AccountView service={service} onBack={onBack} onTab={onTab} />;
}

export function AccountHomeEntry({ onPress }: { onPress: () => void }) {
  const http = useHttp();
  const isDemo = useContext(SessionContext)?.isDemo;
  const service = useMemo(
    () => (isDemo || appConfig.useMocks ? mockAccountService : createHttpAccountService(http)),
    [http, isDemo],
  );
  const { account, loading, error, refresh } = useAccount(service);
  const ledger = useLedger();
  const { colors } = useTheme();

  if (loading && !account) {
    return <Card style={styles.homeEntryLoading}><LoadingState label="Carregando conta..." /></Card>;
  }
  if (error || !account) {
    return (
      <Card style={styles.homeEntryError}>
        <Text variant="bodyBold">Conta indisponível</Text>
        <Text variant="body" style={{ color: colors.textSecondary }}>{error ?? 'Tente novamente.'}</Text>
        <Pressable onPress={() => void refresh()}>
          <Text variant="link" style={{ color: colors.link }}>Tentar novamente</Text>
        </Pressable>
      </Card>
    );
  }

  return (
    <CardPressable onPress={onPress}>
      <View style={styles.homeEntryTitle}>
        <Icon name="account-balance-wallet" size={18} color={colors.onPrimarySoft} />
        <Text variant="label" style={styles.homeEntryTitleText}>{ledger?.isRegisteredProfile ? 'Conta local' : 'Conta corrente'}</Text>
        <Icon name="chevron-right" color={colors.onPrimarySoft} />
      </View>
      <View style={styles.homeEntryBalance}>
        <View style={styles.homeEntryAmount}>
          <Text variant="label">Saldo</Text>
          <AmountText value={ledger?.isRegisteredProfile ? (ledger.snapshot?.balance ?? 0) / 100
            : ledger?.isDemo && ledger.snapshot ? ledger.snapshot.balance / 100 : account.saldo} variant="h2" />
        </View>
      </View>
      {!ledger?.isRegisteredProfile ? (
        <>
          <View style={[styles.homeEntryDivider, { backgroundColor: colors.accentLine }]} />
          <View style={styles.homeEntryLimit}>
            <Text variant="label">Limite disponível</Text>
            <AmountText value={account.limiteDisponivel ?? null} variant="bodyLgBold" />
          </View>
        </>
      ) : null}
      {!ledger?.isDemo && ledger?.snapshot ? (
        <View style={styles.homeEntryLimit}>
          <Text>Carteira simulada</Text>
          <AmountText value={ledger.snapshot.balance / 100} />
        </View>
      ) : null}
    </CardPressable>
  );
}

function CardPressable({ children, onPress }: { children: React.ReactNode; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Conta corrente" onPress={onPress}>
      <Card style={styles.homeEntryCard}>{children}</Card>
    </Pressable>
  );
}

export function StandaloneHarness() {
  return (
    <ValueVisibilityProvider>
      <AccountView service={mockAccountService} onBack={() => undefined} onTab={() => undefined} />
    </ValueVisibilityProvider>
  );
}

function AccountView({
  service,
  onBack,
  onTab,
}: {
  service: AccountService;
} & ModuleNavigationProps) {
  const { account, loading, error, refresh } = useAccount(service);
  const transactionsState = useTransactions(service);
  const ledger = useLedger();
  const local = ledger?.snapshot;
  const { colors } = useTheme();
  const scale = useResponsiveScale();
  const { width } = useWindowDimensions();
  const { toggle: toggleValues } = useValueVisibility();
  const [copyFeedback, setCopyFeedback] = useState('');
  const horizontalPadding = width < 360 ? scale(24) : 24;
  const refreshAll = () => {
    void refresh();
    void transactionsState.refresh();
  };
  const copyAccount = async () => {
    try {
      const copied = await setStringAsync(`Agência: ${account?.agencia ?? ''} · Conta: ${account?.numero ?? ''}`);
      setCopyFeedback(copied ? '✓ Agência e conta copiadas.' : 'Não foi possível copiar os dados da conta.');
    } catch {
      setCopyFeedback('Não foi possível copiar os dados da conta.');
    }
  };

  if (loading && !account) {
    return <Screen><SkeletonState label="Carregando sua conta..." /></Screen>;
  }
  if (error && !account) {
    return <Screen><ErrorState message={error} onRetry={refresh} /></Screen>;
  }
  if (!account) {
    return <Screen><EmptyState message="Conta indisponível." /></Screen>;
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.pageScroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingHorizontal: horizontalPadding }]}
        refreshControl={
          <RefreshControl
            refreshing={loading || transactionsState.loading}
            onRefresh={refreshAll}
            tintColor={colors.primary}
          />
        }
      >
        <ScreenHeader title="Minha conta" onBack={onBack} />
        {error ? <ErrorState message={error} onRetry={refresh} /> : null}
        <View style={styles.accountNumber}>
          <View style={styles.accountIdentity}>
            <Text variant="label">{ledger?.isRegisteredProfile ? 'Conta local de simulação' : 'Conta corrente'}</Text>
            {!ledger?.isRegisteredProfile ? (
              <Text variant="bodyLgBold" adjustsFontSizeToFit numberOfLines={1} ellipsizeMode="tail">{account.numero}</Text>
            ) : null}
          </View>
          {!ledger?.isRegisteredProfile ? <View style={styles.accountActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Copiar agência e conta"
              onPress={() => void copyAccount()}
              style={styles.copyButton}
            >
              <Icon name="content-copy" size={18} color={colors.onPrimarySoft} />
              <Text variant="label" style={{ color: colors.onPrimarySoft }}>Copiar</Text>
            </Pressable>
            <IconButton
              label="Ajuda sobre a conta"
              onPress={() => ledger
                ? ledger.open('help')
                : Alert.alert('Conta corrente', 'Fale com a gente se precisar de ajuda.')}
            >
              <Icon name="help-outline" color={colors.onPrimarySoft} />
            </IconButton>
          </View> : null}
        </View>
        {copyFeedback ? (
          <Text
            variant="bodyBold"
            accessibilityLiveRegion="polite"
            style={{ color: copyFeedback.startsWith('Não') ? colors.danger : colors.primary }}
          >
            {copyFeedback}
          </Text>
        ) : null}

        <Card style={styles.balanceCard}>
          <Text variant="label">Saldo da conta</Text>
          <AmountText
            value={ledger?.isRegisteredProfile ? (local?.balance ?? 0) / 100
              : ledger?.isDemo && local ? local.balance / 100 : account.saldo}
            onToggle={toggleValues}
            variant="h2"
          />
          {!ledger?.isDemo && local ? (
            <>
              <Text variant="body">Carteira simulada</Text>
              <AmountText value={local.balance / 100} />
            </>
          ) : null}
        </Card>

        <View style={styles.shortcutSection}>
          <Text variant="label">Atalhos</Text>
          <ShortcutBar />
        </View>

        <Text variant="label" style={styles.transactionsTitle}>Lançamentos</Text>
        {local?.movements.length ? (
          <>
            <Text variant="bodyBold">Operações simuladas neste aparelho</Text>
            <TransactionList items={local.movements} />
          </>
        ) : null}
        {ledger?.isRegisteredProfile ? (!local?.movements.length ? <EmptyState message="Nenhum lançamento por enquanto." /> : null) : transactionsState.error ? (
          <ErrorState message={transactionsState.error} onRetry={transactionsState.refresh} />
        ) : transactionsState.loading ? (
          <SkeletonState label="Carregando lançamentos..." />
        ) : transactionsState.transactions.length ? (
          <TransactionList items={transactionsState.transactions} />
        ) : (
          <EmptyState message="Nenhum lançamento por enquanto." />
        )}
      </ScrollView>
      <BottomTabBar activeTab="account" onPress={onTab} />
    </View>
  );
}

function IconButton({
  label,
  onPress,
  children,
}: {
  label: string;
  onPress: () => void;
  children: React.ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={styles.iconButton}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  pageScroll: { flex: 1 },
  scrollContent: { paddingBottom: 24 },
  accountNumber: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 1 },
  accountIdentity: { gap: 0 },
  accountActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  copyButton: { minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 6 },
  iconButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  balanceCard: { gap: 0, paddingVertical: 20, marginTop: 12, marginBottom: 20 },
  shortcutSection: { gap: 6, marginBottom: 24 },
  transactionsTitle: { marginBottom: 10 },
  homeEntryCard: { gap: 8, paddingVertical: 14 },
  homeEntryTitle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  homeEntryTitleText: { flex: 1 },
  homeEntryBalance: { flexDirection: 'row', alignItems: 'center' },
  homeEntryAmount: { gap: 4 },
  homeEntryDivider: { height: 1 },
  homeEntryLimit: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  homeEntryLoading: { minHeight: 120, justifyContent: 'center' },
  homeEntryError: { minHeight: 100, padding: 16 },
});
