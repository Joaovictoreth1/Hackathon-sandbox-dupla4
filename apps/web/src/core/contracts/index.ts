export type Mode = 'api' | 'demo';

export interface Session {
  mode: Mode;
  token: string | null;
  user: { id: string; name: string };
}

export interface Account {
  id: string;
  agency: string | null;
  number: string | null;
  balance: number | null;
}

export interface RecordEntry {
  id: string;
  description: string;
  amount: number | null;
  date: string | null;
  kind?: 'credit' | 'debit';
  installments?: number;
}

export interface BankCard {
  id: string;
  holder: string | null;
  lastFour: string | null;
  brand: string;
  expiry: string | null;
  status: string | null;
  totalLimit: number | null;
  availableLimit: number | null;
  dueDate: string | null;
  currentInvoice: number | null;
  invoices: { id: string; date: string | null; monthLabel: string | null; amount: number | null }[];
}

export interface AccountModuleContract {
  getAccount(signal?: AbortSignal): Promise<Account | null>;
  getTransactions(signal?: AbortSignal): Promise<RecordEntry[]>;
}

export interface CardModuleContract {
  getCards(signal?: AbortSignal): Promise<BankCard[]>;
  getMovements(id: string, signal?: AbortSignal): Promise<RecordEntry[]>;
}

export type BankingService = AccountModuleContract & CardModuleContract;

export interface ModuleProps<Service = BankingService> {
  service: Service;
  onError: (error: unknown) => void;
}
