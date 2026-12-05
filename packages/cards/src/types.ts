export interface BankCard {
  id: string;
  nomeTitular: string;
  final: string;
  bandeira: string;
  limiteTotal: number;
  limiteDisponivel: number;
  vencimento: string;
}

export interface CardMovement {
  id: string;
  descricao: string;
  valor: number;
  data: string;
  parcelas?: number;
}
