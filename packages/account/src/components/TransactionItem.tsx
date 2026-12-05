import { colors, formatCurrency, formatDate, ListItem, Text } from '@dupla4/core';
import type { Transaction } from '../types';

function splitDescription(descricao: string): { category: string | null; title: string } {
  const parts = descricao.split(' - ');
  if (parts.length >= 2) {
    return { category: parts[0].trim(), title: parts.slice(1).join(' - ').trim() };
  }
  return { category: null, title: descricao };
}

export function TransactionItem({ transaction }: { transaction: Transaction }) {
  const { category, title } = splitDescription(transaction.descricao);
  const prefix =
    transaction.valor === null || !transaction.tipo
      ? ''
      : transaction.tipo === 'credito'
        ? '+ '
        : '- ';
  const amount = `${prefix}${formatCurrency(prefix && transaction.valor !== null ? Math.abs(transaction.valor) : transaction.valor)}`;
  const subtitleParts = [category, formatDate(transaction.data)].filter(Boolean);
  return (
    <ListItem
      title={title}
      subtitle={subtitleParts.join(' · ')}
      trailing={
        <Text
          adjustsFontSizeToFit
          numberOfLines={1}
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
