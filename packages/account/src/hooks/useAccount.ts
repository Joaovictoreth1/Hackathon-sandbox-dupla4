import { appConfig, useHttp } from '@dupla4/core';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { createHttpAccountService } from '../api/httpService';
import { mockAccountService } from '../api/mockService';
import type { Account } from '../types';

export function useAccount() {
  const http = useHttp();
  const service = useMemo(
    () => (appConfig.useMocks ? mockAccountService : createHttpAccountService(http)),
    [http],
  );
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setAccount(await service.getAccount());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível carregar a conta.');
    } finally {
      setLoading(false);
    }
  }, [service]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { account, loading, error, refresh };
}
