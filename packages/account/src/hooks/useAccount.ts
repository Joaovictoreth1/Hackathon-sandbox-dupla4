import { useCallback, useEffect, useState } from 'react';
import type { AccountService } from '../api/service';
import type { Account } from '../types';

export function useAccount(service: AccountService) {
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
