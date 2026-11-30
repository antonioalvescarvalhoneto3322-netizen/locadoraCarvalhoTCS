import { api } from "./api";

/** Contrato que todo serviço de entidade cumpre (listar, buscarPorId, criar, atualizar, excluir). */
export interface CrudService<T extends { id?: string }> {
  listar: () => Promise<T[]>;
  buscarPorId: (id: string) => Promise<T>;
  criar: (obj: T) => Promise<T>;
  atualizar: (id: string, obj: T) => Promise<T>;
  excluir: (id: string) => Promise<void>;
  /** Lista os registros filtrando por um campo (ex.: { marcaId: "1" }). */
  filtrar: (filtro: Partial<Record<keyof T, string>>) => Promise<T[]>;
}

/**
 * Cria um serviço CRUD tipado para um recurso do JSON Server.
 * Evita repetir o mesmo código em cada serviço de entidade.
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
    // O filtro é feito aqui (e não com ?campo=valor) porque o JSON Server 1.x
    // converte "1" em número e não encontra ids gravados como texto.
    filtrar: async (filtro: Partial<Record<keyof T, string>>): Promise<T[]> => {
      const todos = (await api.get<T[]>(url)).data;
      const condicoes = Object.entries(filtro) as [keyof T, string][];
      return todos.filter((item) => condicoes.every(([campo, valor]) => String(item[campo]) === valor));
    },
  };
}
