import { formatCurrency, formatDate, ListItem } from '@dupla4/core';
import type { CardMovement } from '../types';

export function MovementItem({ movement }: { movement: CardMovement }) {
  return (
    <ListItem
      title={movement.descricao}
      subtitle={`${formatDate(movement.data)}${movement.parcelas ? ` · ${movement.parcelas} parcelas` : ''}`}
      trailing={formatCurrency(movement.valor)}
    />
  );
}
