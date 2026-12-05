import type { BankingService, Session } from '../contracts';

export const demoSession: Session = {
  mode: 'demo', token: null, user: { id: 'demo', name: 'Pessoa visitante' },
};

export const demoBanking: BankingService = {
  getAccount: async () => ({ id: 'demo-account', agency: '0001', number: '12345-6', balance: 4280.75 }),
  getTransactions: async () => [
    { id: 'tx-1', description: 'Salário', date: '2025-11-05', amount: 5200, kind: 'credit' },
    { id: 'tx-2', description: 'Mercado', date: '2025-11-04', amount: 186.4, kind: 'debit' },
    { id: 'tx-3', description: 'Conta de luz', date: '2025-11-02', amount: 142.8, kind: 'debit' },
  ],
  getCards: async () => [{
    id: 'demo-card', holder: 'PESSOA VISITANTE', lastFour: '4821', brand: 'Visa',
    totalLimit: 8000, availableLimit: 6120.5, currentInvoice: 1879.5, dueDate: '2025-11-18',
    invoices: [
      { id: 'invoice-1', date: '2025-10-18', amount: 1420.8 },
      { id: 'invoice-2', date: '2025-09-18', amount: 980 },
    ],
  }],
  getMovements: async (id) => id === 'demo-card' ? [
    { id: 'mov-1', description: 'Cafeteria Central', date: '2025-11-04', amount: 28.5 },
    { id: 'mov-2', description: 'Loja de tecnologia', date: '2025-11-02', amount: 749.9, installments: 3 },
    { id: 'mov-3', description: 'Aplicativo de transporte', date: '2025-11-01', amount: 36.2 },
  ] : [],
};
