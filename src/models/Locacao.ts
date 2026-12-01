export type StatusLocacao = "ABERTA" | "FINALIZADA" | "CANCELADA";

export interface Locacao {
  id?: string;
  dataRetirada: string;
  dataDevolucaoPrevista: string;
  dataDevolucaoReal?: string;
  kmRetirada: number;
  kmDevolucao?: number;
  valorTotal: number;
  status: StatusLocacao;
  clienteId: string;
  veiculoId: string;
}

export const locacaoInicial: Locacao = {
  dataRetirada: "",
  dataDevolucaoPrevista: "",
  kmRetirada: 0,
  valorTotal: 0,
  status: "ABERTA",
  clienteId: "",
  veiculoId: "",
};

export const statusLocacaoLabel: Record<StatusLocacao, string> = {
  ABERTA: "Aberta",
  FINALIZADA: "Finalizada",
  CANCELADA: "Cancelada",
};

const UM_DIA_MS = 24 * 60 * 60 * 1000;

/** Conta quantas diárias tem entre duas datas.
 * Igual locadora de verdade: passou um pouquinho de um dia, já conta mais uma diária.
 * E nunca é menos de 1. */
export function calcularDiarias(inicio: string, fim: string): number {
  const ms = new Date(fim).getTime() - new Date(inicio).getTime();
  if (Number.isNaN(ms) || ms <= 0) return 0;
  return Math.max(1, Math.ceil(ms / UM_DIA_MS));
}

/** RF08: o valor da locação é simplesmente nº de diárias × valor da diária da classe. */
export function calcularValorLocacao(inicio: string, fim: string, valorDiaria: number): number {
  return Number((calcularDiarias(inicio, fim) * valorDiaria).toFixed(2));
}
