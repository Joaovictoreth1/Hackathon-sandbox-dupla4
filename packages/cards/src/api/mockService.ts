import type { BankCard, CardMovement } from '../types';
import type { CardsService } from './service';

const currentMovements: CardMovement[] = [
  { id: '1-gasto-0', descricao: 'Supermercado', valor: 120, data: '2026-09-15T03:00:00.000Z', tipo: 'debito' },
  { id: '1-gasto-1', descricao: 'Netflix', valor: 39.9, data: '2026-09-12T03:00:00.000Z', tipo: 'debito' },
  { id: '1-gasto-2', descricao: 'Loja Exemplo', valor: 100, data: '2026-09-10T00:00:00.000Z', tipo: 'debito' },
];

const cards: BankCard[] = [
  {
    id: '1',
    nomeTitular: 'Bruno Gomes',
    nomeCartao: 'Skala',
    nomeParceiro: 'Skala Ltda',
    bin: '123456',
    final: '3456',
    tipo: 'PL',
    bandeira: 'Skala',
    validade: '10/29',
    status: 'Ativo',
    limiteTotal: 2000,
    limiteDisponivel: 1200,
    vencimento: '2026-10-10T00:00:00.000Z',
    melhorDiaCompra: 20,
    faturaAtual: 259.9,
    faturaAtualMes: '9',
    faturasAnteriores: [
      {
        id: 'fatura-1',
        mes: '8',
        data: '2026-08-15T00:00:00.000Z',
        valor: 800,
        itens: [
          { id: 'fatura-1-0', descricao: 'Mercado Exemplo', valor: 150, data: '2026-08-15T00:00:00.000Z', tipo: 'debito' },
          { id: 'fatura-1-1', descricao: 'Uber', valor: 49.9, data: '2026-09-08T03:00:00.000Z', tipo: 'debito' },
        ],
      },
      { id: 'fatura-10', mes: '10', data: null, valor: 100, itens: [] },
      { id: 'fatura-11', mes: '11', data: null, valor: 100, itens: [] },
    ],
    gastosAtuais: currentMovements,
  },
];

export const mockCardsService: CardsService = {
  getCards: async () => cards,
  getMovements: async () => currentMovements,
};
