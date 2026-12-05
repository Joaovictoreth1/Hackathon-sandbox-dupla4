export interface Account {
  id: string;
  nomeTitular: string;
  agencia: string;
  numero: string;
  saldo: number | null;
  limiteDisponivel: number | null;
}

export interface Transaction {
  id: string;
  descricao: string;
  valor: number | null;
  data: string | null;
  tipo: 'credito' | 'debito' | null;
  categoria?: string | null;
}
