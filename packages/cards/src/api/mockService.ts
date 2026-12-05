import type { BankCard, CardMovement } from '../types';
import type { CardsService } from './service';

const cards: BankCard[] = [
  {
    id: '1',
    nomeTitular: 'Bruno Gomes',
    nomeParceiro: 'Skala Ltda',
    final: '3456',
    bandeira: 'Skala',
    tipo: 'PL',
    limiteTotal: 2000,
    limiteDisponivel: 1200,
    vencimento: '2026-10-10T00:00:00.000Z',
    melhorDiaCompra: 20,
    faturaAtual: 259.9,
    faturaAtualMes: 'Setembro',
    faturasAnteriores: [
      {
        id: 'fatura-1',
        mes: 'Agosto',
        data: null,
        valor: 800,
        itens: [
          { id: 'prev-1', descricao: 'Mercado Exemplo', valor: 150, data: '2026-08-15T00:00:00.000Z', tipo: 'debito' },
          { id: 'prev-2', descricao: 'Uber', valor: 49.9, data: '2026-09-08T03:00:00.000Z', tipo: 'debito' },
        ],
      },
      { id: 'fatura-10', mes: 'Outubro', data: null, valor: 100, itens: [] },
      { id: 'fatura-11', mes: 'Novembro', data: null, valor: 100, itens: [] },
    ],
  },
];

const movements: CardMovement[] = [
  { id: 'mov-1', descricao: 'Loja Exemplo', valor: 100, data: '2026-09-10T00:00:00.000Z', tipo: 'debito' },
  { id: 'mov-2', descricao: 'Netflix', valor: 39.9, data: '2026-09-12T03:00:00.000Z', tipo: 'debito' },
  { id: 'mov-3', descricao: 'Supermercado', valor: 120, data: '2026-09-15T03:00:00.000Z', tipo: 'debito' },
];

export const mockCardsService: CardsService = {
  getCards: async () => cards,
  getMovements: async () => movements,
};
