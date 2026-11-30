export interface Modelo {
  id?: string;
  nome: string;
  ano: number;
  motor: string;
  potenciaCv: number;
  valorMercado: number;
  imagemUrl: string;
  marcaId: string;
  categoriaId: string;
}

export const modeloInicial: Modelo = {
  nome: "",
  ano: new Date().getFullYear(),
  motor: "",
  potenciaCv: 0,
  valorMercado: 0,
  imagemUrl: "",
  marcaId: "",
  categoriaId: "",
};
