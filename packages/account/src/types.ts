export interface Account {
  id: string;
  agencia: string;
  numero: string;
  saldo: number;
}

export interface Transaction {
  id: string;
  descricao: string;
  valor: number;
  data: string;
  tipo: 'credito' | 'debito';
}
