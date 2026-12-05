import { colors, formatCurrency, formatDate, ListItem, Text, useAmountFormatter } from '@dupla4/core';
import type { CardMovement } from '../types';

export function MovementItem({ movement }: { movement: CardMovement }) {
  const formatAmount = useAmountFormatter();
  const isCredit = movement.tipo === 'credito';
  const prefix = movement.valor === null ? '' : isCredit ? '+ ' : '− ';
  const amount = formatAmount(movement.valor, (value) =>
    `${prefix}${formatCurrency(value !== null ? Math.abs(value) : null)}`);

  return (
    <ListItem
      title={movement.descricao}
      subtitle={`${formatDate(movement.data)}${movement.parcelas ? ` · ${movement.parcelas}x` : ''}`}
      trailing={
        <Text
          adjustsFontSizeToFit
          numberOfLines={1}
          style={{ color: isCredit ? colors.success : colors.text, fontFamily: 'Manrope_700Bold', fontVariant: ['tabular-nums'] }}
        >
          {amount}
        </Text>
      }
    />
  );
}
