/**
 * Categoria (exibida no site como "Classe").
 * Define o valor da diária de todos os modelos que pertencem a ela.
 */
export interface Categoria {
  id?: string;
  nome: string;
  valorLocacao: number;
  descricao: string;
  icone: string; // nome de um ícone do bootstrap-icons, ex.: "car-front"
}

export const categoriaInicial: Categoria = {
  nome: "",
  valorLocacao: 0,
  descricao: "",
  icone: "car-front",
};
