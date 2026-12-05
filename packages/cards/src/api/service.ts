import type { BankCard, CardMovement, HomeCardSummary } from '../types';

export interface CardsService {
  getCards(): Promise<BankCard[]>;
  getMovements(cardId: string): Promise<CardMovement[]>;
  getHomeSummary(): Promise<HomeCardSummary>;
}
