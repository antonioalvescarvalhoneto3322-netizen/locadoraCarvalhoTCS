export type StatusManutencao = "EM_ANDAMENTO" | "CONCLUIDA";

export interface Manutencao {
  id?: string;
  data: string;
  descricao: string;
  valor: number;
  status: StatusManutencao;
  veiculoId: string;
}

export const manutencaoInicial: Manutencao = {
  data: new Date().toISOString().slice(0, 10),
  descricao: "",
  valor: 0,
  status: "EM_ANDAMENTO",
  veiculoId: "",
};

export const statusManutencaoLabel: Record<StatusManutencao, string> = {
  EM_ANDAMENTO: "Em andamento",
  CONCLUIDA: "Concluída",
};
