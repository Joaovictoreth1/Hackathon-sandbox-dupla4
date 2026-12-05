import { appConfig, useHttp } from '@dupla4/core';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { createHttpAccountService } from '../api/httpService';
import { mockAccountService } from '../api/mockService';
import type { Transaction } from '../types';

export function useTransactions() {
  const http = useHttp();
  const service = useMemo(
    () => (appConfig.useMocks ? mockAccountService : createHttpAccountService(http)),
    [http],
  );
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
