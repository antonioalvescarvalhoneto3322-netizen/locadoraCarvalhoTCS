import { normalizarPlaca, type Veiculo } from "../models/Veiculo";
import { criarCrudService } from "./crudService";

const crud = criarCrudService<Veiculo>("veiculos");

export const veiculoService = {
  ...crud,
  /** RF04: placa e chassi não podem se repetir. Retorna a mensagem de erro ou null. */
  async validarUnicidade(veiculo: Veiculo): Promise<{ placa?: string; chassi?: string }> {
    const todos = await crud.listar();
    const outros = todos.filter((v) => v.id !== veiculo.id);
    const erros: { placa?: string; chassi?: string } = {};
    if (outros.some((v) => normalizarPlaca(v.placa) === normalizarPlaca(veiculo.placa))) {
      erros.placa = "Já existe um veículo com esta placa.";
    }
    if (outros.some((v) => v.chassi.toUpperCase() === veiculo.chassi.toUpperCase())) {
      erros.chassi = "Já existe um veículo com este chassi.";
    }
    return erros;
  },
};
