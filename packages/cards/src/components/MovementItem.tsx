import { colors, formatCurrency, formatDate, ListItem, Text } from '@dupla4/core';
import type { CardMovement } from '../types';

export function MovementItem({ movement }: { movement: CardMovement }) {
  const prefix = movement.valor === null ? '' : movement.tipo === 'credito' ? '+ ' : '- ';
  const formatted = `${prefix}${formatCurrency(movement.valor !== null ? Math.abs(movement.valor) : null)}`;
  return (
    <ListItem
      title={movement.descricao}
      subtitle={`${formatDate(movement.data)}${movement.parcelas ? ` · ${movement.parcelas} parcelas` : ''}`}
      trailing={
        <Text
          adjustsFontSizeToFit
          numberOfLines={1}
          style={{
            color: movement.tipo === 'credito' ? colors.success : colors.text,
            fontWeight: '700',
          }}
        >
          {formatted}
        </Text>
      }
    />
  );
}
