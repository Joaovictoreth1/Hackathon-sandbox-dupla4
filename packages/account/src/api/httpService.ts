import type { HttpClient } from '@dupla4/core';
import type { AccountService } from './service';
import type { Account, Transaction } from '../types';

export function createHttpAccountService(http: HttpClient): AccountService {
  return {
    getAccount: () => http.get<Account>('/account'),
    getTransactions: () => http.get<Transaction[]>('/account/transactions'),
  };
}
