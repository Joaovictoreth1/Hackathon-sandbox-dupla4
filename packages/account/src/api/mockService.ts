import type { AccountService } from './service';
import type { Account, Transaction } from '../types';

const account: Account = {
  id: 'acc-001',
  agencia: '0001',
  numero: '12345-6',
  saldo: 4280.75,
};

const transactions: Transaction[] = [
  { id: 'tx-1', descricao: 'Salário', valor: 5200, data: '2025-11-05', tipo: 'credito' },
  { id: 'tx-2', descricao: 'Mercado', valor: 186.4, data: '2025-11-04', tipo: 'debito' },
  { id: 'tx-3', descricao: 'Conta de luz', valor: 142.8, data: '2025-11-02', tipo: 'debito' },
];

export const mockAccountService: AccountService = {
  getAccount: async () => account,
  getTransactions: async () => transactions,
};
