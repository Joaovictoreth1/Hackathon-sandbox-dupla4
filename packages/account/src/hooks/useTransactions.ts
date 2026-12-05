import { useCallback, useEffect, useState } from 'react';
import type { AccountService } from '../api/service';
import type { Transaction } from '../types';

export function useTransactions(service: AccountService) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setTransactions(await service.getTransactions());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível carregar as movimentações.');
    } finally {
      setLoading(false);
    }
  }, [service]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { transactions, loading, error, refresh };
}
