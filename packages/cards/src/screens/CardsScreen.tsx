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
  Text,
  useHttp,
} from '@dupla4/core';
import { useMemo, useState } from 'react';
import { createHttpCardsService } from '../api/httpService';
import { mockCardsService } from '../api/mockService';
import type { CardsService } from '../api/service';
import { useCardMovements } from '../hooks/useCardMovements';
import { useCards } from '../hooks/useCards';
import { MovementItem } from '../components/MovementItem';
import type { BankCard } from '../types';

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
  if (!card) return <Screen><EmptyState message="Você ainda não possui cartões." /><Button title="Atualizar cartões" onPress={cardsState.refresh} variant="secondary" /></Screen>;

  return (
    <Screen scroll>
      <Text variant="title">Meus cartões</Text>
      {cardsState.error ? <ErrorState message={cardsState.error} onRetry={cardsState.refresh} /> : null}
      {cardsState.cards.length > 1 ? (
        <ShortcutGrid>
          {cardsState.cards.map((item) => (
            <Button key={item.id} title={`Final ${item.final}`} onPress={() => setSelectedId(item.id)} variant={item.id === card.id ? 'primary' : 'secondary'} />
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
      <Card style={{ backgroundColor: colors.primary, minHeight: 196, justifyContent: 'space-between' }}>
        <Text style={{ color: colors.surface, fontWeight: '700' }}>{card.bandeira}</Text>
        <Text adjustsFontSizeToFit numberOfLines={1} ellipsizeMode="tail" style={{ color: colors.surface, fontSize: 22, letterSpacing: 3 }}>•••• •••• •••• {card.final}</Text>
        <Text adjustsFontSizeToFit numberOfLines={1} ellipsizeMode="tail" style={{ color: colors.surface }}>{card.nomeTitular}</Text>
      </Card>
      <Card>
        <ListItem title="Limite total" trailing={formatCurrency(card.limiteTotal)} />
        <ListItem title="Limite disponível" trailing={formatCurrency(card.limiteDisponivel)} />
        <ListItem title="Vencimento" trailing={formatDate(card.vencimento)} />
        <ListItem title="Fatura atual" trailing={formatCurrency(card.faturaAtual ?? null)} />
      </Card>
      <Text variant="heading">Atalhos</Text>
      <Card>
        <ListItem title="Bloquear cartão" subtitle="Bloqueio temporário" />
        <ListItem title="Ver fatura" subtitle="Acompanhe seus gastos" />
        <ListItem title="Cartão virtual" subtitle="Compre com segurança" />
      </Card>
      <Text variant="heading">Faturas anteriores</Text>
      {card.faturasAnteriores?.length ? (
        <Card>
          {card.faturasAnteriores.map((invoice) => (
            <ListItem key={invoice.id} title={formatDate(invoice.data)} trailing={formatCurrency(invoice.valor)} />
          ))}
        </Card>
      ) : <EmptyState message="Nenhuma fatura anterior disponível." />}
      <Text variant="heading">Movimentações</Text>
      {movementsState.error ? (
        <ErrorState message={movementsState.error} onRetry={movementsState.refresh} />
      ) : movementsState.loading ? (
        <LoadingState label="Carregando movimentações..." />
      ) : movementsState.movements.length ? (
        <Card>
          {movementsState.movements.map((movement) => <MovementItem key={movement.id} movement={movement} />)}
        </Card>
      ) : (
        <EmptyState message="Nenhuma movimentação por enquanto." />
      )}
    </>
  );
}
