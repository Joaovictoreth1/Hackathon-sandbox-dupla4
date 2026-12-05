import {
  appConfig,
  AmountText,
  BottomTabBar,
  Button,
  Card,
  EmptyState,
  ErrorState,
  formatDate,
  formatMonthName,
  Icon,
  pressShortcut,
  Screen,
  ScreenHeader,
  SessionContext,
  SkeletonState,
  ShortcutBar,
  Text,
  TransactionList,
  useAmountFormatter,
  useHttp,
  useLedger,
  useTheme,
  useValueVisibility,
} from '@dupla4/core';
import type { ModuleNavigationProps } from '@dupla4/core';
import { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { createHttpCardsService } from '../api/httpService';
import { mockCardsService } from '../api/mockService';
import type { CardsService } from '../api/service';
import { useCardMovements } from '../hooks/useCardMovements';
import { useCards } from '../hooks/useCards';
import type { BankCard, HomeCardSummary } from '../types';

export function CardsScreen({ onBack, onTab }: ModuleNavigationProps) {
  const http = useHttp();
  const ledger = useLedger();
  const isDemo = useContext(SessionContext)?.isDemo;
  const service = useMemo(
    () => (isDemo || appConfig.useMocks ? mockCardsService : createHttpCardsService(http)),
    [http, isDemo],
  );
  if (!ledger?.isRegisteredProfile) return <CardsView service={service} onBack={onBack} onTab={onTab} />;
  return (
    <View style={{ flex: 1 }}>
      <Screen scroll>
        <ScreenHeader title="Meu cartão" onBack={onBack} />
        <Card>
          <Text variant="h3">Cartão virtual de simulação</Text>
          <Text>{ledger.snapshot?.card.blocked ? 'Bloqueado' : 'Ativo'}</Text>
          <Text>Final {ledger.snapshot?.card.number.slice(-4) ?? '—'}</Text>
        </Card>
        <Button title="Ver cartão digital" onPress={() => pressShortcut('Cartão Digital', () => ledger.open('digital-card'))} />
        <ShortcutBar />
      </Screen>
      <BottomTabBar activeTab="cards" onPress={onTab} />
    </View>
  );
}

export function CardsHomeEntry({ onPress }: { onPress: () => void }) {
  const http = useHttp();
  const ledger = useLedger();
  const isDemo = useContext(SessionContext)?.isDemo;
  const service = useMemo(
    () => (isDemo || appConfig.useMocks ? mockCardsService : createHttpCardsService(http)),
    [http, isDemo],
  );
  const { colors } = useTheme();
  const [summary, setSummary] = useState<HomeCardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setSummary(await service.getHomeSummary());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível carregar seu cartão.');
    } finally {
      setLoading(false);
    }
  }, [service]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  if (ledger?.isRegisteredProfile) {
    return (
      <Card style={styles.homeCard}>
        <Pressable accessibilityRole="button" onPress={onPress}>
          <Text variant="bodyBold">Cartão virtual de simulação</Text>
          <Text>Final {ledger.snapshot?.card.number.slice(-4) ?? '—'}</Text>
        </Pressable>
      </Card>
    );
  }

  if (loading && !summary) {
    return <Card style={styles.homeLoading}><SkeletonState label="Carregando cartão..." /></Card>;
  }
  if (error || !summary) {
    return (
      <Card style={styles.homeError}>
        <Text variant="bodyBold">Cartão indisponível</Text>
        <Text variant="body" style={{ color: colors.textSecondary }}>{error ?? 'Tente novamente.'}</Text>
        <Pressable accessibilityRole="button" onPress={() => void refresh()}>
          <Text variant="link" style={{ color: colors.link }}>Tentar novamente</Text>
        </Pressable>
      </Card>
    );
  }

  return (
    <Card style={styles.homeCard}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Cartão final ${summary.final}`}
      >
        <View style={styles.homeCardTitle}>
          <Icon name="credit-card" size={20} color={colors.onPrimarySoft} />
          <Text variant="bodyBold" style={styles.homeCardTitleText}>Cartão Final {summary.final}</Text>
          <Icon name="chevron-right" color={colors.onPrimarySoft} />
        </View>
      </Pressable>
      <View style={styles.homeInvoice}>
        <Text variant="label">Fatura aberta</Text>
        <AmountText value={ledger?.isDemo && ledger.snapshot ? ledger.snapshot.due / 100 : summary.faturaAtual} variant="h2" />
        {!ledger?.isDemo && ledger?.snapshot ? (
          <View>
            <Text variant="label">Fatura simulada</Text>
            <AmountText value={ledger.snapshot.due / 100} variant="body" />
          </View>
        ) : null}
        <Text variant="body">Anuidade Bonificada</Text>
      </View>
      <View style={styles.homeCardButtons}>
        <Button
          title="Pagar fatura"
          onPress={() => pressShortcut('Pagar fatura', ledger ? () => ledger.open('invoice-pay') : undefined)}
          style={styles.homeActionButton}
        />
        <Button
          title="Parcelar fatura"
          onPress={() => pressShortcut('Parcelar fatura', ledger ? () => ledger.open('invoice-plan') : undefined)}
          variant="outline"
          style={styles.homeActionButton}
        />
      </View>
      <View style={styles.homeLimit}>
        <Text variant="label">Limite disponível</Text>
        <AmountText
          value={summary.limiteDisponivel}
          variant="body"
        />
      </View>
    </Card>
  );
}

export function StandaloneHarness() {
  return <CardsView service={mockCardsService} onBack={() => undefined} onTab={() => undefined} />;
}

function CardsView({
  service,
  onBack,
  onTab,
}: {
  service: CardsService;
} & ModuleNavigationProps) {
  const cardsState = useCards(service);
  const [selectedId, setSelectedId] = useState<string>();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const [refreshVersion, setRefreshVersion] = useState(0);
  const cardWidth = Math.min(width - 48, 363);
  const card = cardsState.cards.find((item) => item.id === selectedId) ?? cardsState.cards[0];
  const refreshAll = () => {
    setRefreshVersion((version) => version + 1);
    void cardsState.refresh();
  };

  if (cardsState.loading && !card) {
    return <Screen><SkeletonState label="Carregando seus cartões..." /></Screen>;
  }
  if (cardsState.error && !card) {
    return <Screen><ErrorState message={cardsState.error} onRetry={cardsState.refresh} /></Screen>;
  }
  if (!card) {
    return <Screen><EmptyState message="Você ainda não possui cartões." /></Screen>;
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.pageScroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={cardsState.loading}
            onRefresh={refreshAll}
            tintColor={colors.primary}
          />
        }
      >
        <ScreenHeader title="Meu cartão" onBack={onBack} />
        {cardsState.error ? <ErrorState message={cardsState.error} onRetry={cardsState.refresh} /> : null}
        <ScrollView
          horizontal
          style={styles.carousel}
          snapToInterval={cardWidth + 12}
          snapToAlignment="start"
          decelerationRate="fast"
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carouselContent}
          onMomentumScrollEnd={(event) => {
            const index = Math.round(event.nativeEvent.contentOffset.x / (cardWidth + 12));
            const selected = cardsState.cards[index];
            if (selected) setSelectedId(selected.id);
          }}
        >
          {cardsState.cards.map((item) => (
            <CardHero key={item.id} card={item} width={cardWidth} />
          ))}
        </ScrollView>
        <CardDetails key={`${card.id}-${refreshVersion}`} card={card} service={service} />
      </ScrollView>
      <BottomTabBar activeTab="cards" onPress={onTab} />
    </View>
  );
}

function CardHero({ card, width }: { card: BankCard; width: number }) {
  const { colors } = useTheme();
  const raw = card.status?.trim() ?? '';
  const active = /^(ativo|ativado|active)$/i.test(raw);
  const label = active ? 'Ativo' : raw;
  return (
    <Card style={[styles.cardHero, {
      width,
      backgroundColor: colors.cardStart,
      experimental_backgroundImage: `linear-gradient(135deg, ${colors.cardStart}, ${colors.cardEnd})`,
    } as never]}>
      <View style={[styles.accentStripe, { backgroundColor: colors.primary }]} />
      <View style={styles.cardHeroTop}>
        <Image
          source={require('../../assets/portal-logo-white.png')}
          accessibilityLabel="Portal do cartão"
          resizeMode="contain"
          style={styles.cardLogo}
        />
        <View style={[styles.ownershipTag, { backgroundColor: colors.tagBg }]}>
          <Text variant="label" style={{ color: colors.onTag }}>{card.titularidade ?? 'Titular'}</Text>
        </View>
      </View>
      <View style={styles.cardHolderRow}>
        <View style={styles.cardHolder}>
          <Text variant="body" style={{ color: colors.text }}>Nome</Text>
          <Text variant="h2" adjustsFontSizeToFit numberOfLines={1} ellipsizeMode="tail" style={{ color: colors.text }}>
            {card.nomeTitular}
          </Text>
        </View>
        <View style={styles.cardFinal}>
          <Text variant="body" style={{ color: colors.text }}>Final</Text>
          <Text variant="h3" style={{ color: colors.text }}>{card.final}</Text>
        </View>
      </View>
      <View style={styles.cardMetaRow}>
        <View>
          <Text variant="body" style={{ color: colors.text }}>{card.bandeira}</Text>
          <Text variant="body" style={{ color: colors.text }}>Validade {card.validade ?? '—'}</Text>
        </View>
        {raw ? (
          <View testID="card-status" style={[styles.statusTag, { backgroundColor: active ? colors.primary : colors.frozen }]}>
            <Text variant="label" style={{ color: active ? colors.onPrimary : colors.text }}>{label}</Text>
          </View>
        ) : null}
      </View>
    </Card>
  );
}

function CardDetails({ card, service }: { card: BankCard; service: CardsService }) {
  const movementsState = useCardMovements(service, card.id);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
  const { colors } = useTheme();
  const { visible } = useValueVisibility();
  const formatAmount = useAmountFormatter();
  const usedLimit = card.limiteTotal !== null && card.limiteDisponivel !== null
    ? Math.max(0, card.limiteTotal - card.limiteDisponivel)
    : null;
  const usage = card.limiteTotal && card.limiteTotal > 0 && usedLimit !== null
    ? Math.min(100, Math.round((usedLimit / card.limiteTotal) * 100))
    : null;
  const selectedInvoice = card.faturasAnteriores.find((invoice) => invoice.id === selectedInvoiceId) ?? null;
  const displayedMovements = selectedInvoice?.itens ?? movementsState.movements;

  return (
    <>
      <Card style={styles.limitsCard}>
        {visible && usage !== null ? (
          <View style={[styles.progressTrack, { backgroundColor: colors.primarySoft }]} accessibilityRole="progressbar" accessibilityLabel="Limite utilizado" accessibilityValue={{ min: 0, max: 100, now: usage }}>
            <View style={[styles.progressFill, { width: `${usage}%`, backgroundColor: colors.primary }]} />
          </View>
        ) : null}
        <View style={styles.limitRow}>
          <Text variant="label">Limite disponível</Text>
          <Text variant="bodyLgBold" style={{ fontVariant: ['tabular-nums'] }}>{formatAmount(card.limiteDisponivel)}</Text>
        </View>
        <View style={styles.limitRow}>
          <Text variant="label">Limite total</Text>
          <Text variant="bodyLgBold" style={{ fontVariant: ['tabular-nums'] }}>{formatAmount(card.limiteTotal)}</Text>
        </View>
        <View style={styles.limitRow}>
          <Text variant="label">Vencimento da fatura</Text>
          <Text variant="bodyLgBold">{formatDate(card.vencimento)}</Text>
        </View>
      </Card>
      <View style={styles.shortcutSection}>
        <Text variant="label">Atalhos</Text>
        <ShortcutBar />
      </View>
      <Text variant="h3" style={styles.movementsTitle}>
        {selectedInvoice ? `Movimentações · ${formatMonthName(selectedInvoice.mes)}` : 'Movimentações'}
      </Text>
      {selectedInvoice ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ver movimentações atuais"
          onPress={() => setSelectedInvoiceId(null)}
        >
          <Text variant="link" style={{ color: colors.link }}>Ver movimentações atuais</Text>
        </Pressable>
      ) : null}
      {!selectedInvoice && movementsState.error ? (
        <ErrorState message={movementsState.error} onRetry={movementsState.refresh} />
      ) : !selectedInvoice && movementsState.loading ? (
        <SkeletonState label="Carregando movimentações..." />
      ) : displayedMovements.length ? (
        <TransactionList items={displayedMovements} />
      ) : (
        <EmptyState message={selectedInvoice ? 'Esta fatura não possui movimentações.' : 'Nenhuma movimentação por enquanto.'} />
      )}
      <View style={[styles.sectionDivider, { backgroundColor: colors.primarySoft }]} />
      {card.faturasAnteriores.length ? (
        <View style={styles.invoiceHistory}>
          <Text variant="h3">Faturas anteriores</Text>
          {card.faturasAnteriores.map((invoice) => {
            const title = `Fatura de ${formatMonthName(invoice.mes)}`;
            const active = selectedInvoiceId === invoice.id;
            return (
              <Pressable
                key={invoice.id}
                accessibilityRole="button"
                accessibilityLabel={title}
                accessibilityState={{ selected: active }}
                onPress={() => setSelectedInvoiceId(active ? null : invoice.id)}
                style={[
                  styles.invoiceRow,
                  active && { backgroundColor: colors.primarySoft, borderColor: colors.primaryBorder },
                ]}
              >
                <View style={styles.invoiceCopy}>
                  <Text variant="bodyBold">{title}</Text>
                  <Text variant="body" style={{ color: colors.textSecondary }}>
                    {active ? 'Selecionada · ' : ''}{invoice.itens.length} lançamentos
                  </Text>
                </View>
                <Text variant="bodyBold" style={{ fontVariant: ['tabular-nums'] }}>{formatAmount(invoice.valor)}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  pageScroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingBottom: 24 },
  carousel: { marginHorizontal: -24, marginTop: 7, marginBottom: 8 },
  carouselContent: { gap: 12, paddingHorizontal: 24 },
  cardHero: { minHeight: 176, justifyContent: 'space-between', paddingVertical: 16 },
  accentStripe: { width: 38, height: 3, borderRadius: 2 },
  cardHeroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  cardLogo: { width: 151, height: 44 },
  ownershipTag: { height: 25, paddingHorizontal: 8, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  cardHolderRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 },
  cardHolder: { flex: 1, gap: 4 },
  cardFinal: { minWidth: 50, gap: 4 },
  cardMetaRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  statusTag: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  progressTrack: { height: 8, borderRadius: 8, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 8 },
  limitsCard: { marginTop: 16, paddingVertical: 16 },
  limitRow: { minHeight: 26, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  shortcutSection: { gap: 12, marginTop: 24 },
  movementsTitle: { marginBottom: 14 },
  sectionDivider: { height: 1, marginTop: 16 },
  invoiceHistory: { gap: 8, marginTop: 16 },
  invoiceRow: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  invoiceCopy: { flex: 1, gap: 4 },
  homeCard: { gap: 6, paddingVertical: 14 },
  homeCardTitle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  homeCardTitleText: { flex: 1 },
  homeInvoice: { gap: 4 },
  homeCardButtons: { flexDirection: 'row', gap: 8 },
  homeActionButton: { flex: 1, paddingHorizontal: 8 },
  homeLimit: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  homeLoading: { minHeight: 140, justifyContent: 'center' },
  homeError: { minHeight: 100, padding: 16 },
});
