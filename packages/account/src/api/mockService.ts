import type { AccountService } from './service';
import type { Account, Transaction } from '../types';

const account: Account = {
  id: 'conta-1',
  nomeTitular: 'Bruno Gomes',
  agencia: '0001',
  numero: '123456-7',
  saldo: 430,
  limiteDisponivel: 604.1,
};

const transactions: Transaction[] = [
  { id: 'tx-1', categoria: 'Pix Recebido', descricao: 'Jorge da Silva', valor: 119, data: '2026-11-12', tipo: 'credito' },
  { id: 'tx-2', categoria: 'Restaurante', descricao: 'Burguer King', valor: 56.7, data: '2026-11-12', tipo: 'debito' },
  { id: 'tx-3', categoria: 'Serviço', descricao: 'Salão de Beleza', valor: 81.99, data: '2026-11-12', tipo: 'debito' },
  { id: 'tx-4', categoria: 'Combustível', descricao: 'Posto Via 7', valor: 103.39, data: '2026-11-12', tipo: 'debito' },
  { id: 'tx-5', categoria: 'Pix Enviado', descricao: 'Amanda F. Cunha', valor: 29, data: '2026-11-11', tipo: 'debito' },
  { id: 'tx-6', categoria: 'Restaurante', descricao: 'Casa Verde', valor: 96.7, data: '2026-11-11', tipo: 'debito' },
  { id: 'tx-7', categoria: 'Pix Enviado', descricao: 'FG Refrigração', valor: 299, data: '2026-11-09', tipo: 'debito' },
  { id: 'tx-8', categoria: 'Pix Recebido', descricao: 'IBCD', valor: 1500, data: '2026-11-09', tipo: 'credito' },
  { id: 'tx-9', categoria: 'Restaurante', descricao: 'Casa Verde', valor: 36.7, data: '2026-11-08', tipo: 'debito' },
  { id: 'tx-10', categoria: 'Serviço', descricao: 'Netflix', valor: 19.99, data: '2026-11-07', tipo: 'debito' },
  { id: 'tx-11', categoria: 'Farmácia', descricao: 'Drogasmil', valor: 84.21, data: '2026-11-07', tipo: 'debito' },
  { id: 'tx-12', categoria: 'Pix Enviado', descricao: 'Amanda F. Cunha', valor: 29, data: '2026-11-07', tipo: 'debito' },
];

export const mockAccountService: AccountService = {
  getAccount: async () => account,
  getTransactions: async () => transactions,
};
