export type FormaPagamento = "PIX" | "CARTAO_CREDITO" | "CARTAO_DEBITO" | "DINHEIRO" | "BOLETO";
export type StatusPagamento = "PENDENTE" | "PAGO" | "ESTORNADO";
export type TipoPagamento = "CAUCAO" | "PARCELA" | "SALDO";

export interface Pagamento {
  id?: string;
  data: string;
  valor: number;
  forma: FormaPagamento;
  status: StatusPagamento;
  tipo: TipoPagamento;
  locacaoId: string;
}

export const pagamentoInicial: Pagamento = {
  data: "",
  valor: 0,
  forma: "PIX",
  status: "PAGO",
  tipo: "CAUCAO",
  locacaoId: "",
};

export const formaPagamentoLabel: Record<FormaPagamento, string> = {
  PIX: "Pix",
  CARTAO_CREDITO: "Cartão de crédito",
  CARTAO_DEBITO: "Cartão de débito",
  DINHEIRO: "Dinheiro",
  BOLETO: "Boleto",
};

export const statusPagamentoLabel: Record<StatusPagamento, string> = {
  PENDENTE: "Pendente",
  PAGO: "Pago",
  ESTORNADO: "Estornado",
};

export const tipoPagamentoLabel: Record<TipoPagamento, string> = {
  CAUCAO: "Caução",
  PARCELA: "Parcela",
  SALDO: "Saldo",
};

/** Soma só o que já foi pago de verdade. Pagamento pendente ou estornado não entra na conta. */
export function totalPago(pagamentos: Pagamento[]): number {
  return pagamentos.filter((p) => p.status === "PAGO").reduce((soma, p) => soma + p.valor, 0);
}
