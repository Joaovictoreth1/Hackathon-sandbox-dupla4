import { appConfig, useHttp } from '@dupla4/core';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { createHttpCardsService } from '../api/httpService';
import { mockCardsService } from '../api/mockService';
import type { BankCard } from '../types';

export function useCards() {
  const http = useHttp();
  const service = useMemo(
    () => (appConfig.useMocks ? mockCardsService : createHttpCardsService(http)),
    [http],
  );
  const [cards, setCards] = useState<BankCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setCards(await service.getCards());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível carregar seus cartões.');
    } finally {
      setLoading(false);
    }
  }, [service]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { cards, loading, error, refresh };
}
