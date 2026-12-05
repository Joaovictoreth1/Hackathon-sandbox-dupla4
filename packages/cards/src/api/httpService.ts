import type { HttpClient } from '@dupla4/core';
import type { BankCard, CardMovement } from '../types';
import type { CardsService } from './service';

export function createHttpCardsService(http: HttpClient): CardsService {
  return {
    getCards: () => http.get<BankCard[]>('/cards'),
    getMovements: (cardId) => http.get<CardMovement[]>(`/cards/${cardId}/movements`),
  };
}
