import { formatCurrency, formatDate, ListItem, Text } from '@dupla4/core';
import type { Transaction } from '../types';

export function TransactionItem({ transaction }: { transaction: Transaction }) {
  const prefix = transaction.valor === null || !transaction.tipo ? '' : transaction.tipo === 'credito' ? '+ ' : '− ';
  const amount = `${prefix}${formatCurrency(prefix && transaction.valor !== null ? Math.abs(transaction.valor) : transaction.valor)}`;
  return (
    <ListItem
      title={transaction.descricao}
      subtitle={formatDate(transaction.data)}
      trailing={<Text adjustsFontSizeToFit numberOfLines={1} ellipsizeMode="tail" style={{ color: transaction.tipo === 'credito' ? '#18794E' : '#17211F' }}>{amount}</Text>}
    />
  );
}
