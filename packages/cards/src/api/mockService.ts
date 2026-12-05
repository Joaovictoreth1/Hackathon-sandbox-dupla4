import type { BankCard, CardMovement } from '../types';
import type { CardsService } from './service';

const cards: BankCard[] = [
  {
    id: 'card-001',
    nomeTitular: 'JOÃO VICTOR',
    final: '4821',
    bandeira: 'Visa',
    limiteTotal: 8000,
    limiteDisponivel: 6120.5,
    vencimento: '2025-11-18',
    faturaAtual: 1879.5,
    faturasAnteriores: [
      { id: 'invoice-oct', data: '2025-10-18', valor: 1420.8 },
      { id: 'invoice-sep', data: '2025-09-18', valor: 980 },
    ],
  },
];

const movements: CardMovement[] = [
  { id: 'mov-1', descricao: 'Cafeteria Central', valor: 28.5, data: '2025-11-04' },
  { id: 'mov-2', descricao: 'Loja de tecnologia', valor: 749.9, data: '2025-11-02', parcelas: 3 },
  { id: 'mov-3', descricao: 'Aplicativo de transporte', valor: 36.2, data: '2025-11-01' },
];

export const mockCardsService: CardsService = {
  getCards: async () => cards,
  getMovements: async () => movements,
};
