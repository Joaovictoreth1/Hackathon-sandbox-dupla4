import { appConfig, useHttp } from '@dupla4/core';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { createHttpCardsService } from '../api/httpService';
import { mockCardsService } from '../api/mockService';
import type { CardMovement } from '../types';

export function useCardMovements(cardId: string) {
  const http = useHttp();
  const service = useMemo(
    () => (appConfig.useMocks ? mockCardsService : createHttpCardsService(http)),
    [http],
  );
  const [movements, setMovements] = useState<CardMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setMovements(await service.getMovements(cardId));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível carregar as movimentações.');
    } finally {
      setLoading(false);
    }
  }, [cardId, service]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { movements, loading, error, refresh };
}
