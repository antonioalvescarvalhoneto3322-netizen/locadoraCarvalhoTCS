import { somenteDigitos, type Cliente } from "../models/Cliente";
import { criarCrudService } from "./crudService";

const crud = criarCrudService<Cliente>("clientes");

export const clienteService = {
  ...crud,
  /** RF06: CPF e CNH não podem se repetir. */
  async validarUnicidade(cliente: Cliente): Promise<{ cpf?: string; cnh?: string }> {
    const outros = (await crud.listar()).filter((c) => c.id !== cliente.id);
    const erros: { cpf?: string; cnh?: string } = {};
    if (outros.some((c) => somenteDigitos(c.cpf) === somenteDigitos(cliente.cpf))) {
      erros.cpf = "Já existe um cliente com este CPF.";
    }
    if (outros.some((c) => somenteDigitos(c.cnh) === somenteDigitos(cliente.cnh))) {
      erros.cnh = "Já existe um cliente com esta CNH.";
    }
    return erros;
  },
};
