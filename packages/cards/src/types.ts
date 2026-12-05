export interface BankCard {
  id: string;
  nomeTitular: string;
  nomeCartao: string;
  nomeParceiro: string;
  bin: string;
  final: string;
  tipo: string;
  bandeira: string;
  validade: string | null;
  status: string | null;
  limiteTotal: number | null;
  limiteDisponivel: number | null;
  vencimento: string | null;
  melhorDiaCompra: number | null;
  faturaAtual: number | null;
  faturaAtualMes: string | null;
  faturasAnteriores: CardInvoice[];
  gastosAtuais: CardMovement[];
  titularidade?: 'Titular' | 'Dependente' | string;
}

export interface HomeCardSummary {
  final: string;
  faturaAtual: number | null;
  limiteDisponivel: number | null;
}

export interface CardInvoice {
  id: string;
  mes: string | null;
  data: string | null;
  valor: number | null;
  itens: CardMovement[];
}

export interface CardMovement {
  id: string;
  descricao: string;
  valor: number | null;
  data: string | null;
  tipo?: 'credito' | 'debito' | null;
  parcelas?: number;
  categoria?: string | null;
}
