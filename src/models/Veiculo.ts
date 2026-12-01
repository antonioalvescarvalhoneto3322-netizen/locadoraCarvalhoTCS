export type SituacaoVeiculo = "DISPONIVEL" | "LOCADO" | "MANUTENCAO";

export interface Veiculo {
  id?: string;
  chassi: string;
  placa: string;
  anoFabricacao: number;
  cor: string;
  kmRodado: number;
  modeloId: string;
}

export const veiculoInicial: Veiculo = {
  chassi: "",
  placa: "",
  anoFabricacao: new Date().getFullYear(),
  cor: "",
  kmRodado: 0,
  modeloId: "",
};

export const situacaoVeiculoLabel: Record<SituacaoVeiculo, string> = {
  DISPONIVEL: "Disponível",
  LOCADO: "Locado",
  MANUTENCAO: "Em manutenção",
};

/** Deixa a placa sempre no mesmo formato: maiúscula, sem traço e sem espaço.
 * Assim "abc-1d23" e "ABC1D23" são reconhecidas como a mesma placa. */
export function normalizarPlaca(placa: string): string {
  return placa.toUpperCase().replace(/[^A-Z0-9]/g, "");
}
