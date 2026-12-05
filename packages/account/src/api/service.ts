import type { Account, Transaction } from '../types';

export interface AccountService {
  getAccount(): Promise<Account | null>;
  getTransactions(contaId?: string): Promise<Transaction[]>;
}
