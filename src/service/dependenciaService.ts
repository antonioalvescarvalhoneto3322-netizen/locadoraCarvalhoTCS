import { RegraNegocioError } from "./RegraNegocioError";
import { locacaoService } from "./locacaoService";
import { manutencaoService } from "./manutencaoService";
import { modeloService } from "./modeloService";
import { veiculoService } from "./veiculoService";

/**
 * RN06: não dá pra excluir algo que tem "filhos" ligados a ele.
 * Ex.: se a BMW tem modelos cadastrados, excluir a BMW deixaria esses modelos órfãos.
 * Cada função confere um tipo de registro e, se tiver filhos, avisa quantos são.
 */
export const dependenciaService = {
  async verificarMarca(id: string): Promise<void> {
    const modelos = await modeloService.filtrar({ marcaId: id });
    if (modelos.length > 0) {
      throw new RegraNegocioError(
        `Esta marca não pode ser excluída: possui ${modelos.length} modelo(s) vinculado(s).`,
      );
    }
  },

  async verificarCategoria(id: string): Promise<void> {
    const modelos = await modeloService.filtrar({ categoriaId: id });
    if (modelos.length > 0) {
      throw new RegraNegocioError(
        `Esta classe não pode ser excluída: possui ${modelos.length} modelo(s) vinculado(s).`,
      );
    }
  },

  async verificarModelo(id: string): Promise<void> {
    const veiculos = await veiculoService.filtrar({ modeloId: id });
    if (veiculos.length > 0) {
      throw new RegraNegocioError(
        `Este modelo não pode ser excluído: possui ${veiculos.length} veículo(s) vinculado(s).`,
      );
    }
  },

  async verificarVeiculo(id: string): Promise<void> {
    const [locacoes, manutencoes] = await Promise.all([
      locacaoService.filtrar({ veiculoId: id }),
      manutencaoService.filtrar({ veiculoId: id }),
    ]);
    if (locacoes.length > 0 || manutencoes.length > 0) {
      throw new RegraNegocioError(
        `Este veículo não pode ser excluído: possui ${locacoes.length} locação(ões) e ` +
          `${manutencoes.length} manutenção(ões) vinculada(s).`,
      );
    }
  },

  async verificarCliente(id: string): Promise<void> {
    const locacoes = await locacaoService.filtrar({ clienteId: id });
    if (locacoes.length > 0) {
      throw new RegraNegocioError(
        `Este cliente não pode ser excluído: possui ${locacoes.length} locação(ões) vinculada(s).`,
      );
    }
  },
};
