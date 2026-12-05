import { useCallback, useEffect, useState } from 'react';
import type { CardsService } from '../api/service';
import type { CardMovement } from '../types';

export function useCardMovements(service: CardsService, cardId: string) {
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
