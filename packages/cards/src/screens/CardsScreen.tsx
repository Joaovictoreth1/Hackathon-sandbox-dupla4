import {
  appConfig,
  Button,
  Card,
  EmptyState,
  ErrorState,
  formatCurrency,
  formatDate,
  ListItem,
  LoadingState,
  Screen,
  Text,
  useHttp,
} from '@dupla4/core';
import { useMemo } from 'react';
import { createHttpCardsService } from '../api/httpService';
import { mockCardsService } from '../api/mockService';
import type { CardsService } from '../api/service';
import { useCardMovements } from '../hooks/useCardMovements';
import { useCards } from '../hooks/useCards';
import { MovementItem } from '../components/MovementItem';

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
  const card = cardsState.cards[0];
  const movementsState = useCardMovements(service, card?.id ?? '');

  if (cardsState.loading && !card) return <Screen><LoadingState label="Carregando seus cartões..." /></Screen>;
  if (cardsState.error && !card) return <Screen><ErrorState message={cardsState.error} onRetry={cardsState.refresh} /></Screen>;
  if (!card) return <Screen><EmptyState message="Você ainda não possui cartões." /></Screen>;

  return (
    <Screen scroll>
      <Text variant="title">Meus cartões</Text>
      <Card style={{ backgroundColor: '#123B35', minHeight: 196, justifyContent: 'space-between' }}>
        <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>{card.bandeira}</Text>
        <Text style={{ color: '#FFFFFF', fontSize: 22, letterSpacing: 3 }}>•••• •••• •••• {card.final}</Text>
        <Text style={{ color: '#FFFFFF' }}>{card.nomeTitular}</Text>
      </Card>
      <Card>
        <ListItem title="Limite total" trailing={formatCurrency(card.limiteTotal)} />
        <ListItem title="Limite disponível" trailing={formatCurrency(card.limiteDisponivel)} />
        <ListItem title="Vencimento" trailing={formatDate(card.vencimento)} />
      </Card>
      <Text variant="heading">Atalhos</Text>
      <Card>
        <ListItem title="Bloquear cartão" subtitle="Bloqueio temporário" />
        <ListItem title="Ver fatura" subtitle="Acompanhe seus gastos" />
        <ListItem title="Cartão virtual" subtitle="Compre com segurança" />
      </Card>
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
      <Button title="Atualizar cartões" onPress={cardsState.refresh} variant="secondary" />
    </Screen>
  );
}
