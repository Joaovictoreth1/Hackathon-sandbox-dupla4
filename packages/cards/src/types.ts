export interface BankCard {
  id: string;
  nomeTitular: string;
  final: string;
  bandeira: string;
  limiteTotal: number | null;
  limiteDisponivel: number | null;
  vencimento: string | null;
  faturaAtual?: number | null;
  faturasAnteriores?: CardInvoice[];
}

export interface CardInvoice {
  id: string;
  data: string | null;
  valor: number | null;
}

export interface CardMovement {
  id: string;
  descricao: string;
  valor: number | null;
  data: string | null;
  parcelas?: number;
}
