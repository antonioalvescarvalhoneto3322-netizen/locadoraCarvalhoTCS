/**
 * No PDF ela se chama Categoria; no site a gente chama de "Classe"
 * (Executivo, Esportivo, Supercarro).
 * É ela que define quanto custa a diária de todos os carros que pertencem a ela.
 */
export interface Categoria {
  id?: string;
  nome: string;
  valorLocacao: number;
  descricao: string;
  icone: string; // nome de um ícone do bootstrap-icons, tipo "gem" ou "briefcase"
}

export const categoriaInicial: Categoria = {
  nome: "",
  valorLocacao: 0,
  descricao: "",
  icone: "car-front",
};
