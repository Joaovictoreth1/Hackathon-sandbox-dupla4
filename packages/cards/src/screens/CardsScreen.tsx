import {
  Button,
  Card,
  colors,
  EmptyState,
  ErrorState,
  formatCurrency,
  formatDate,
  formatDateGroupLabel,
  formatMonthName,
  ListItem,
  LoadingState,
  radii,
  Screen,
  ShortcutGrid,
  ShortcutStrip,
  spacing,
  Text,
  typography,
  useHttp,
  useSessionContract,
} from '@dupla4/core';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { createHttpCardsService } from '../api/httpService';
import { mockCardsService } from '../api/mockService';
import type { CardsService } from '../api/service';
import { useCardMovements } from '../hooks/useCardMovements';
import { useCards } from '../hooks/useCards';
import { MovementItem } from '../components/MovementItem';
import type { BankCard, CardMovement } from '../types';

export function CardsScreen() {
  const http = useHttp();
  const { isDemo } = useSessionContract();
  const service = useMemo(
    () => (isDemo ? mockCardsService : createHttpCardsService(http)),
    [http, isDemo],
  );
  return <CardsView service={service} />;
}

export function StandaloneHarness() {
  return <CardsView service={mockCardsService} />;
}

function CardsView({ service }: { service: CardsService }) {
  const cardsState = useCards(service);
  const [selectedId, setSelectedId] = useState<string>();
  const card = cardsState.cards.find((item) => item.id === selectedId) ?? cardsState.cards[0];

  if (cardsState.loading && !card) return <Screen><LoadingState label="Carregando seus cartões..." /></Screen>;
  if (cardsState.error && !card) return <Screen><ErrorState message={cardsState.error} onRetry={cardsState.refresh} /></Screen>;
  if (!card) {
    return (
      <Screen>
        <EmptyState message="Você ainda não possui cartões." />
        <Button title="Atualizar cartões" onPress={cardsState.refresh} variant="secondary" />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      {cardsState.error ? <ErrorState message={cardsState.error} onRetry={cardsState.refresh} /> : null}
      {cardsState.cards.length > 1 ? (
        <ShortcutGrid>
          {cardsState.cards.map((item) => (
            <Button
              key={item.id}
              title={`${item.nomeCartao} · ${item.final}`}
              onPress={() => setSelectedId(item.id)}
              variant={item.id === card.id ? 'primary' : 'secondary'}
            />
          ))}
        </ShortcutGrid>
      ) : null}
      <CardDetails key={card.id} card={card} service={service} />
      <Button
        title="Atualizar cartões"
        onPress={cardsState.refresh}
        loading={cardsState.loading}
        variant="secondary"
      />
    </Screen>
  );
}

function groupMovementsByDate(movements: CardMovement[]): { label: string; items: CardMovement[] }[] {
  const groups: { label: string; items: CardMovement[] }[] = [];
  for (const movement of movements) {
    const label = formatDateGroupLabel(movement.data);
    const existing = groups[groups.length - 1];
    if (existing && existing.label === label) {
      existing.items.push(movement);
    } else {
      groups.push({ label, items: [movement] });
    }
  }
  return groups;
}

function CardDetails({ card, service }: { card: BankCard; service: CardsService }) {
  const movementsState = useCardMovements(service, card.id);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string>('current');

  const usedLimit =
    card.limiteTotal !== null && card.limiteDisponivel !== null
      ? Math.max(0, card.limiteTotal - card.limiteDisponivel)
      : null;
  const usageRatio =
    card.limiteTotal && card.limiteTotal > 0 && usedLimit !== null
      ? Math.min(100, Math.round((usedLimit / card.limiteTotal) * 100))
      : null;

  const selectedInvoice =
    selectedInvoiceId === 'current'
      ? null
      : card.faturasAnteriores.find((inv) => inv.id === selectedInvoiceId) ?? null;

  const displayedMovements = selectedInvoice ? selectedInvoice.itens : movementsState.movements;
  const groupedMovements = useMemo(
    () => groupMovementsByDate(displayedMovements),
    [displayedMovements],
  );

  return (
    <View style={styles.container}>
      <Card tone="night" style={styles.visualCard}>
        <View style={styles.cardTopRow}>
          <Text style={styles.cardBrand} adjustsFontSizeToFit numberOfLines={1}>{card.bandeira}</Text>
          <View style={styles.cardTag}>
            <Text style={styles.cardTagText} numberOfLines={1}>{card.status ?? 'Status indisponível'}</Text>
          </View>
        </View>
        <Text adjustsFontSizeToFit numberOfLines={1} style={styles.cardNumber}>
          •••• •••• •••• {card.final}
        </Text>
        <View style={styles.cardBottomRow}>
          <View style={styles.cardHolder}>
            <Text style={styles.cardName} adjustsFontSizeToFit numberOfLines={1}>{card.nomeTitular}</Text>
            <Text style={styles.cardPartner} numberOfLines={1}>{card.nomeParceiro}</Text>
          </View>
          <View style={styles.cardFinalBox}>
            <Text style={styles.cardFinalLabel}>Validade</Text>
            <Text style={styles.cardFinalValue}>{card.validade ?? '—'}</Text>
          </View>
        </View>
      </Card>

      <Card>
        <View style={styles.limitHeader}>
          <View style={styles.invoiceBox}>
            <Text variant="caption">Fatura atual {card.faturaAtualMes ? `(${formatMonthName(card.faturaAtualMes)})` : ''}</Text>
            <Text variant="title" adjustsFontSizeToFit numberOfLines={1} style={styles.invoiceValue}>
              {formatCurrency(card.faturaAtual)}
            </Text>
          </View>
          <View style={styles.availableBox}>
            <Text variant="caption">Limite disponível</Text>
            <Text style={styles.availableValue} adjustsFontSizeToFit numberOfLines={1}>{formatCurrency(card.limiteDisponivel)}</Text>
          </View>
        </View>
        {usageRatio !== null ? <View style={styles.progressTrack} accessibilityRole="progressbar" accessibilityLabel="Limite utilizado" accessibilityValue={{ min: 0, max: 100, now: usageRatio }}>
          <View style={[styles.progressFill, { width: `${usageRatio}%` }]} />
        </View> : null}
        <ListItem title="Limite utilizado" trailing={formatCurrency(usedLimit)} />
        <ListItem title="Limite total" trailing={formatCurrency(card.limiteTotal)} />
        <ListItem title="Vencimento" trailing={formatDate(card.vencimento)} />
        {card.melhorDiaCompra !== null ? (
          <ListItem title="Melhor dia de compra" trailing={`Dia ${card.melhorDiaCompra}`} />
        ) : null}
      </Card>

      <ShortcutStrip />

      <View style={styles.sectionHeader}>
        <Text variant="heading">Faturas anteriores</Text>
        {selectedInvoice ? (
          <Pressable onPress={() => setSelectedInvoiceId('current')}>
            <Text style={styles.linkText}>Ver fatura atual</Text>
          </Pressable>
        ) : null}
      </View>
      {card.faturasAnteriores.length ? (
        <Card>
          {card.faturasAnteriores.map((invoice) => {
            const active = selectedInvoiceId === invoice.id;
            const title = invoice.mes ? `Fatura de ${formatMonthName(invoice.mes)}` : formatDate(invoice.data);
            return (
              <ListItem
                key={invoice.id}
                title={active ? `${title} (selecionada)` : title}
                subtitle={invoice.itens.length ? `${invoice.itens.length} lançamentos` : 'Fatura fechada'}
                trailing={formatCurrency(invoice.valor)}
                onPress={() => setSelectedInvoiceId(active ? 'current' : invoice.id)}
              />
            );
          })}
        </Card>
      ) : (
        <EmptyState message="Nenhuma fatura anterior disponível." />
      )}

      <Text variant="heading">
        {selectedInvoice
          ? `Movimentações · ${formatMonthName(selectedInvoice.mes)}`
          : 'Movimentações'}
      </Text>
      {!selectedInvoice && movementsState.error ? (
        <ErrorState message={movementsState.error} onRetry={movementsState.refresh} />
      ) : !selectedInvoice && movementsState.loading ? (
        <LoadingState label="Carregando movimentações..." />
      ) : groupedMovements.length ? (
        <View style={styles.movementsList}>
          {groupedMovements.map((group) => (
            <View key={group.label} style={styles.dateGroup}>
              <Text variant="caption" style={styles.dateGroupLabel}>{group.label}</Text>
              {group.items.map((movement) => (
                <MovementItem key={movement.id} movement={movement} />
              ))}
            </View>
          ))}
        </View>
      ) : (
        <EmptyState message="Nenhuma movimentação por enquanto." />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  visualCard: {
    minHeight: 168,
    padding: 20,
    borderRadius: radii.xl,
    justifyContent: 'space-between',
  },
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardBrand: { flex: 1, marginRight: spacing.sm, color: colors.onPrimary, fontSize: 16, fontWeight: '800' },
  cardTag: {
    maxWidth: '55%',
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.sm,
  },
  cardTagText: { color: colors.primaryDark, fontSize: 12, fontWeight: '700' },
  cardNumber: { color: '#FFFFFF', fontSize: 20, fontWeight: '700', letterSpacing: 2.5 },
  cardBottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  cardHolder: { flex: 1, marginRight: 12 },
  cardName: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  cardPartner: { color: colors.onPrimary, fontSize: 12 },
  cardFinalBox: { alignItems: 'flex-end' },
  cardFinalLabel: { color: colors.onPrimary, fontSize: 11 },
  cardFinalValue: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  limitHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', gap: spacing.sm },
  invoiceValue: { color: colors.text, fontSize: typography.value },
  invoiceBox: { flex: 1 },
  availableBox: { flex: 1, alignItems: 'flex-end' },
  availableValue: { color: colors.primaryDark, fontWeight: '700', fontSize: 16 },
  progressTrack: {
    height: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
  },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  linkText: { color: colors.primaryLink, fontWeight: '700', fontSize: 14 },
  movementsList: { gap: spacing.sm },
  dateGroup: { gap: spacing.xs },
  dateGroupLabel: { color: colors.primaryDark, fontWeight: '700', paddingTop: spacing.xs },
});
