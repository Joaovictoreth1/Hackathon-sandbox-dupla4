import type { AccountService } from './service';
import type { Account, Transaction } from '../types';

const account: Account = {
  id: 'conta-1',
  nomeTitular: 'Bruno Gomes',
  agencia: '0001',
  numero: '123456-7',
  saldo: 1500,
  limiteDisponivel: 22,
};

const transactions: Transaction[] = [
  { id: 'transacao-4', descricao: 'Serviço - Salão de Beleza', valor: 81.99, data: '2026-11-12T03:00:00.000Z', tipo: 'debito' },
  { id: 'transacao-3', descricao: 'Restaurante - Burguer King', valor: 56.7, data: '2026-11-12T03:00:00.000Z', tipo: 'debito' },
  { id: 'transacao-2', descricao: 'Pix Recebido - Jorge da Silva', valor: 119, data: '2026-11-12T03:00:00.000Z', tipo: 'credito' },
  { id: 'transacao-6', descricao: 'Pix Enviado - Amanda F. Cunha', valor: 29, data: '2026-11-11T03:00:00.000Z', tipo: 'debito' },
  { id: 'transacao-8', descricao: 'Pix Enviado - FG Refrigeração', valor: 299, data: '2026-11-09T03:00:00.000Z', tipo: 'debito' },
  { id: 'transacao-10', descricao: 'Restaurante - Casa Verde', valor: 36.7, data: '2026-11-08T03:00:00.000Z', tipo: 'debito' },
  { id: 'transacao-12', descricao: 'Farmácia - Drogasmil', valor: 84.21, data: '2026-11-07T03:00:00.000Z', tipo: 'debito' },
  { id: 'transacao-1', descricao: 'Pagamento recebido', valor: 500, data: '2026-09-20T00:00:00.000Z', tipo: 'credito' },
];

export const mockAccountService: AccountService = {
  getAccount: async () => account,
  getTransactions: async () => transactions,
};
