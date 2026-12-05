import { formatCurrency, formatDate, ListItem, Text } from '@dupla4/core';
import type { Transaction } from '../types';

export function TransactionItem({ transaction }: { transaction: Transaction }) {
  const amount = `${transaction.tipo === 'credito' ? '+' : '−'} ${formatCurrency(transaction.valor)}`;
  return (
    <ListItem
      title={transaction.descricao}
      subtitle={formatDate(transaction.data)}
      trailing={<Text style={{ color: transaction.tipo === 'credito' ? '#18794E' : '#17211F' }}>{amount}</Text>}
    />
  );
}
