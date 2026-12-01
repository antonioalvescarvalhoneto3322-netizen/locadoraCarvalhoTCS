import { normalizarPlaca, type Veiculo } from "../models/Veiculo";
import { criarCrudService } from "./crudService";

const crud = criarCrudService<Veiculo>("veiculos");

export const veiculoService = {
  ...crud,
  /** RF04: confere se a placa ou o chassi já são de outro carro.
   * Devolve os erros encontrados (ou um objeto vazio, se estiver tudo certo).
   * O próprio carro é ignorado, senão a edição sempre daria erro. */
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
