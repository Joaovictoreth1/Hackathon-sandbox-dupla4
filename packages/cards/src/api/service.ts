import type { BankCard, CardMovement } from '../types';

export interface CardsService {
  getCards(): Promise<BankCard[]>;
  getMovements(cardId: string): Promise<CardMovement[]>;
}
