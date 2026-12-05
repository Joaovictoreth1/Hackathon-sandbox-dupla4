import { formatCurrency, formatDate, ListItem, Text, useTheme } from '@dupla4/core';
import type { Transaction } from '../types';

export function TransactionItem({ transaction }: { transaction: Transaction }) {
  const { colors } = useTheme();
  const parts = transaction.descricao.split(' - ');
  const title = transaction.categoria ?? parts[0] ?? transaction.descricao;
  const subtitle = transaction.categoria
    ? transaction.descricao
    : parts.length > 1
      ? parts.slice(1).join(' - ')
      : formatDate(transaction.data);
  const prefix =
    transaction.valor === null || !transaction.tipo
      ? ''
      : transaction.tipo === 'credito'
        ? '+ '
        : '− ';
  const amount = `${prefix}${formatCurrency(prefix && transaction.valor !== null ? Math.abs(transaction.valor) : transaction.valor)}`;
  return (
    <ListItem
      title={title}
      subtitle={subtitle}
      trailing={
        <Text
          adjustsFontSizeToFit
          numberOfLines={1}
          ellipsizeMode="tail"
          style={{
            color: transaction.tipo === 'credito' ? colors.success : colors.text,
            fontFamily: 'Manrope_700Bold',
            fontVariant: ['tabular-nums'],
          }}
        >
          {amount}
        </Text>
      }
    />
  );
}
