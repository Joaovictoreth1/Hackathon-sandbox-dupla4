import type { BankCard, CardMovement, HomeCardSummary } from '../types';
import type { CardsService } from './service';

const movements: CardMovement[] = [
  { id: 'mov-1', categoria: 'Pix Recebido', descricao: 'Jorge da Silva', valor: 119, data: '2026-11-12', tipo: 'credito' },
  { id: 'mov-2', categoria: 'Restaurante', descricao: 'Burguer King', valor: 56.7, data: '2026-11-12', tipo: 'debito' },
  { id: 'mov-3', categoria: 'Serviço', descricao: 'Salão de Beleza', valor: 81.99, data: '2026-11-12', tipo: 'debito' },
  { id: 'mov-4', categoria: 'Combustível', descricao: 'Posto Via 7', valor: 103.39, data: '2026-11-12', tipo: 'debito' },
  { id: 'mov-5', categoria: 'Pix Enviado', descricao: 'Amanda F. Cunha', valor: 29, data: '2026-11-11', tipo: 'debito' },
  { id: 'mov-6', categoria: 'Restaurante', descricao: 'Casa Verde', valor: 96.7, data: '2026-11-11', tipo: 'debito' },
  { id: 'mov-7', categoria: 'Pix Enviado', descricao: 'FG Refrigração', valor: 299, data: '2026-11-09', tipo: 'debito' },
  { id: 'mov-8', categoria: 'Pix Recebido', descricao: 'IBCD', valor: 1500, data: '2026-11-09', tipo: 'credito' },
  { id: 'mov-9', categoria: 'Restaurante', descricao: 'Casa Verde', valor: 36.7, data: '2026-11-08', tipo: 'debito' },
  { id: 'mov-10', categoria: 'Serviço', descricao: 'Netflix', valor: 19.99, data: '2026-11-07', tipo: 'debito' },
  { id: 'mov-11', categoria: 'Farmácia', descricao: 'Drogasmil', valor: 84.21, data: '2026-11-07', tipo: 'debito' },
  { id: 'mov-12', categoria: 'Pix Enviado', descricao: 'Amanda F. Cunha', valor: 29, data: '2026-11-07', tipo: 'debito' },
];

const cards: BankCard[] = [
  {
    id: 'card-loudes-9084',
    nomeTitular: 'Loudes da Silva',
    nomeCartao: 'Credsystem',
    nomeParceiro: 'Credsystem',
    bin: '000000',
    final: '9084',
    tipo: 'Titular',
    bandeira: 'Visa',
    validade: '10/29',
    status: 'Ativo',
    limiteTotal: 2500,
    limiteDisponivel: 604.1,
    vencimento: '2026-11-18',
    melhorDiaCompra: 10,
    faturaAtual: 1540.32,
    faturaAtualMes: '11',
    faturasAnteriores: [
      {
        id: 'fatura-2026-08',
        mes: '8',
        data: '2026-08-18',
        valor: 800,
        itens: [
          { id: 'fatura-2026-08-1', descricao: 'Mercado Exemplo', valor: 150, data: '2026-08-15', tipo: 'debito' },
          { id: 'fatura-2026-08-2', descricao: 'Uber', valor: 49.9, data: '2026-08-08', tipo: 'debito' },
        ],
      },
      { id: 'fatura-2026-10', mes: '10', data: null, valor: 100, itens: [] },
      { id: 'fatura-2026-11', mes: '11', data: null, valor: 100, itens: [] },
    ],
    gastosAtuais: movements,
    titularidade: 'Titular',
  },
  {
    id: 'card-thales-9086',
    nomeTitular: 'Thales Silva',
    nomeCartao: 'Credsystem',
    nomeParceiro: 'Credsystem',
    bin: '000000',
    final: '9086',
    tipo: 'Dependente',
    bandeira: 'Visa',
    validade: '10/29',
    status: 'Ativo',
    limiteTotal: 1800,
    limiteDisponivel: 920,
    vencimento: '2026-11-18',
    melhorDiaCompra: 10,
    faturaAtual: null,
    faturaAtualMes: null,
    faturasAnteriores: [],
    gastosAtuais: movements,
    titularidade: 'Dependente',
  },
];

const homeSummary: HomeCardSummary = {
  final: cards[0].final,
  faturaAtual: 1540.32,
  limiteDisponivel: 604.1,
};

export const mockCardsService: CardsService = {
  getCards: async () => cards,
  getMovements: async () => movements,
  getHomeSummary: async () => homeSummary,
};
