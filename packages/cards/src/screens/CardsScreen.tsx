import {
  appConfig,
  Button,
  Card,
  colors,
  EmptyState,
  ErrorState,
  formatCurrency,
  formatDate,
  ListItem,
  LoadingState,
  Screen,
  ShortcutGrid,
  spacing,
  Text,
  useHttp,
} from '@dupla4/core';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { createHttpCardsService } from '../api/httpService';
import { mockCardsService } from '../api/mockService';
import type { CardsService } from '../api/service';
import { useCardMovements } from '../hooks/useCardMovements';
import { useCards } from '../hooks/useCards';
import { MovementItem } from '../components/MovementItem';
import type { BankCard } from '../types';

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

export function CardsScreen() {
  const http = useHttp();
  const service = useMemo(
    () => (appConfig.useMocks ? mockCardsService : createHttpCardsService(http)),
    [http],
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
      <Text variant="heading">Meu cartão</Text>
      {cardsState.error ? <ErrorState message={cardsState.error} onRetry={cardsState.refresh} /> : null}
      {cardsState.cards.length > 1 ? (
        <ShortcutGrid>
          {cardsState.cards.map((item) => (
            <Button
              key={item.id}
              title={`${item.bandeira} · Final ${item.final}`}
              onPress={() => setSelectedId(item.id)}
              variant={item.id === card.id ? 'primary' : 'secondary'}
            />
          ))}
        </ShortcutGrid>
      ) : null}
      <CardDetails key={card.id} card={card} service={service} />
      <Button title="Atualizar cartões" onPress={cardsState.refresh} loading={cardsState.loading} variant="secondary" />
    </Screen>
  );
}

function CardDetails({ card, service }: { card: BankCard; service: CardsService }) {
  const movementsState = useCardMovements(service, card.id);

  return (
    <>
      <Card style={styles.plasticCard}>
        <View style={styles.plasticTop}>
          <Text style={styles.plasticBrand}>{card.bandeira}</Text>
          <View style={styles.typePill}>
            <Text style={styles.typePillText}>{card.tipo}</Text>
          </View>
        </View>
        <View style={styles.plasticBottom}>
          <View>
            <Text style={styles.plasticLabel}>Parceiro</Text>
            <Text adjustsFontSizeToFit numberOfLines={1} style={styles.plasticHolder}>
              {card.nomeParceiro}
            </Text>
          </View>
          <View style={styles.finalBox}>
            <Text style={styles.plasticLabel}>Final</Text>
            <Text style={styles.plasticFinal}>{card.final}</Text>
          </View>
        </View>
      </Card>

      <Card style={styles.summaryCard}>
        <ListItem
          title={card.faturaAtualMes ? `Fatura aberta (${card.faturaAtualMes})` : 'Fatura aberta'}
          trailing={<Text style={styles.boldValue}>{formatCurrency(card.faturaAtual ?? null)}</Text>}
        />
        <ListItem title="Limite disponível" trailing={formatCurrency(card.limiteDisponivel)} />
        <ListItem title="Limite total" trailing={formatCurrency(card.limiteTotal)} />
        <ListItem title="Vencimento" trailing={formatDate(card.vencimento)} />
        {card.melhorDiaCompra !== null ? (
          <ListItem title="Melhor dia de compra" trailing={`Dia ${card.melhorDiaCompra}`} />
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

      <Text style={styles.sectionHeading}>Movimentações</Text>
      {movementsState.error ? (
        <ErrorState message={movementsState.error} onRetry={movementsState.refresh} />
      ) : movementsState.loading ? (
        <LoadingState label="Carregando movimentações..." />
      ) : movementsState.movements.length ? (
        <Card>
          {movementsState.movements.map((movement) => (
            <MovementItem key={movement.id} movement={movement} />
          ))}
        </Card>
      ) : (
        <EmptyState message="Nenhuma movimentação por enquanto." />
      )}

      <Text style={styles.sectionHeading}>Faturas anteriores</Text>
      {card.faturasAnteriores?.length ? (
        <Card>
          {card.faturasAnteriores.map((invoice) => (
            <ListItem
              key={invoice.id}
              title={invoice.mes ?? formatDate(invoice.data)}
              subtitle={invoice.itens?.length ? `${invoice.itens.length} lançamento(s)` : undefined}
              trailing={<Text style={styles.boldValue}>{formatCurrency(invoice.valor)}</Text>}
            />
          ))}
        </Card>
      ) : (
        <EmptyState message="Nenhuma fatura anterior disponível." />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  plasticCard: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    minHeight: 196,
    padding: 20,
    justifyContent: 'space-between',
  },
  plasticTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  plasticBrand: { color: colors.surface, fontSize: 22, fontWeight: '700' },
  typePill: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  typePillText: { color: colors.surface, fontSize: 12, fontWeight: '700' },
  plasticBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', gap: spacing.md },
  plasticLabel: { color: colors.primaryLight, fontSize: 12 },
  plasticHolder: { color: colors.surface, fontSize: 20, fontWeight: '700' },
  finalBox: { alignItems: 'flex-end' },
  plasticFinal: { color: colors.surface, fontSize: 18, fontWeight: '700', letterSpacing: 1 },
  summaryCard: { backgroundColor: colors.surfaceSubtle },
  boldValue: { color: colors.text, fontWeight: '700' },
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
