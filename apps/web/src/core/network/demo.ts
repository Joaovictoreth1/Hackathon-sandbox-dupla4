import type { BankingService, Session } from '../contracts';

export const demoSession: Session = {
  mode: 'demo',
  token: null,
  user: { id: 'demo', name: 'Bruno' },
};

export const demoBanking: BankingService = {
  getAccount: async () => ({ id: 'conta-1', agency: '0001', number: '123456-7', balance: 1500 }),
  getTransactions: async () => [
    { id: 'transacao-4', description: 'Serviço - Salão de Beleza', date: '2026-11-12T03:00:00.000Z', amount: 81.99, kind: 'debit' },
    { id: 'transacao-3', description: 'Restaurante - Burguer King', date: '2026-11-12T03:00:00.000Z', amount: 56.7, kind: 'debit' },
    { id: 'transacao-2', description: 'Pix Recebido - Jorge da Silva', date: '2026-11-12T03:00:00.000Z', amount: 119, kind: 'credit' },
    { id: 'transacao-6', description: 'Pix Enviado - Amanda F. Cunha', date: '2026-11-11T03:00:00.000Z', amount: 29, kind: 'debit' },
  ],
  getCards: async () => [
    {
      id: '1',
      holder: 'Bruno Gomes',
      lastFour: '3456',
      brand: 'Skala',
      expiry: '10/29',
      status: 'Ativo',
      totalLimit: 2000,
      availableLimit: 1200,
      currentInvoice: 259.9,
      dueDate: '2026-10-10T00:00:00.000Z',
      invoices: [
        { id: 'fatura-1', date: null, monthLabel: 'Agosto', amount: 800 },
        { id: 'fatura-10', date: null, monthLabel: 'Outubro', amount: 100 },
        { id: 'fatura-11', date: null, monthLabel: 'Novembro', amount: 100 },
      ],
    },
  ],
  getMovements: async (id) =>
    id === '1'
      ? [
          { id: 'mov-1', description: 'Loja Exemplo', date: '2026-09-10T00:00:00.000Z', amount: 100, kind: 'debit' },
          { id: 'mov-2', description: 'Netflix', date: '2026-09-12T03:00:00.000Z', amount: 39.9, kind: 'debit' },
          { id: 'mov-3', description: 'Supermercado', date: '2026-09-15T03:00:00.000Z', amount: 120, kind: 'debit' },
        ]
      : [],
};
