import { useCallback, useEffect, useState } from 'react';
import type { CardsService } from '../api/service';
import type { BankCard } from '../types';

export function useCards(service: CardsService) {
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
