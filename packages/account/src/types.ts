export interface Account {
  id: string;
  agencia: string;
  numero: string;
  nomeTitular: string;
  saldo: number | null;
  limite: number | null;
}

export interface Transaction {
  id: string;
  descricao: string;
  valor: number | null;
  data: string | null;
  tipo: 'credito' | 'debito' | null;
}
