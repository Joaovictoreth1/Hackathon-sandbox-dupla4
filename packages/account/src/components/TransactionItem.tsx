import { colors, formatCurrency, formatDate, ListItem, Text } from '@dupla4/core';
import type { Transaction } from '../types';

export function TransactionItem({ transaction }: { transaction: Transaction }) {
  const parts = transaction.descricao.split(' - ');
  const title = parts[0] ?? transaction.descricao;
  const subtitle = parts.length > 1 ? parts.slice(1).join(' - ') : formatDate(transaction.data);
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
            fontWeight: '700',
          }}
        >
          {amount}
        </Text>
      }
    />
  );
}
