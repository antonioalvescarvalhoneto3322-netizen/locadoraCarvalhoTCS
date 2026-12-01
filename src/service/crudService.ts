import { api } from "./api";

/** As funções que todo service tem (é o que o PDF pede: listar, buscarPorId,
 * criar, atualizar e excluir), mais o filtrar, que a gente usa bastante. */
export interface CrudService<T extends { id?: string }> {
  listar: () => Promise<T[]>;
  buscarPorId: (id: string) => Promise<T>;
  criar: (obj: T) => Promise<T>;
  atualizar: (id: string, obj: T) => Promise<T>;
  excluir: (id: string) => Promise<void>;
  /** Lista só os registros que batem com o filtro, tipo { marcaId: "1" }. */
  filtrar: (filtro: Partial<Record<keyof T, string>>) => Promise<T[]>;
}

/**
 * Uma "fábrica" de services. As 11 entidades precisam das mesmas funções,
 * então em vez de copiar e colar 11 vezes, a gente escreve uma vez aqui.
 * O <T> diz de qual entidade é: criarCrudService<Marca>("marcas")
 * cria um service em que tudo já vem tipado como Marca.
 */
export function criarCrudService<T extends { id?: string }>(recurso: string): CrudService<T> {
  const url = `/${recurso}`;
  return {
    listar: async (): Promise<T[]> => (await api.get<T[]>(url)).data,
    buscarPorId: async (id: string): Promise<T> => (await api.get<T>(`${url}/${id}`)).data,
    criar: async (obj: T): Promise<T> => {
      const { id: _semId, ...dados } = obj;
      return (await api.post<T>(url, dados)).data;
    },
    atualizar: async (id: string, obj: T): Promise<T> =>
      (await api.put<T>(`${url}/${id}`, { ...obj, id })).data,
    excluir: async (id: string): Promise<void> => {
      await api.delete(`${url}/${id}`);
    },
    // Filtramos aqui no código, e não com ?marcaId=1 na URL, por causa de uma pegadinha
    // do JSON Server 1.x: ele transforma o "1" em número e aí não acha os ids,
    // que estão salvos como texto. Descobrimos isso testando a regra RN06.
    filtrar: async (filtro: Partial<Record<keyof T, string>>): Promise<T[]> => {
      const todos = (await api.get<T[]>(url)).data;
      const condicoes = Object.entries(filtro) as [keyof T, string][];
      return todos.filter((item) => condicoes.every(([campo, valor]) => String(item[campo]) === valor));
    },
  };
}
