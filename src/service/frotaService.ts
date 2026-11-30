import type { Categoria } from "../models/Categoria";
import type { Locacao } from "../models/Locacao";
import type { Manutencao } from "../models/Manutencao";
import type { Marca } from "../models/Marca";
import type { Modelo } from "../models/Modelo";
import type { SituacaoVeiculo, Veiculo } from "../models/Veiculo";
import { categoriaService } from "./categoriaService";
import { locacaoService } from "./locacaoService";
import { manutencaoService } from "./manutencaoService";
import { marcaService } from "./marcaService";
import { modeloService } from "./modeloService";
import { veiculoService } from "./veiculoService";

/** Veículo com todos os dados relacionados, pronto para exibir na tela. */
export interface VeiculoCompleto {
  veiculo: Veiculo;
  modelo?: Modelo;
  marca?: Marca;
  categoria?: Categoria;
  situacao: SituacaoVeiculo;
}

/** Item do ranking de modelos mais alugados. */
export interface ModeloRanking {
  modelo: Modelo;
  marca?: Marca;
  categoria?: Categoria;
  totalLocacoes: number;
  receita: number;
  /** Um veículo deste modelo que está disponível agora (para ir direto à locação). */
  veiculoDisponivelId?: string;
  /** Qualquer veículo deste modelo (para abrir os detalhes quando nenhum está disponível). */
  veiculoId?: string;
}

/** RF16: locado se tem locação ABERTA; em manutenção se tem manutenção EM_ANDAMENTO. */
export function calcularSituacao(
  veiculoId: string,
  locacoes: Locacao[],
  manutencoes: Manutencao[],
): SituacaoVeiculo {
  if (locacoes.some((l) => l.veiculoId === veiculoId && l.status === "ABERTA")) return "LOCADO";
  if (manutencoes.some((m) => m.veiculoId === veiculoId && m.status === "EM_ANDAMENTO")) {
    return "MANUTENCAO";
  }
  return "DISPONIVEL";
}

function porId<T extends { id?: string }>(lista: T[]): Map<string, T> {
  return new Map(lista.map((item) => [item.id ?? "", item]));
}

export const frotaService = {
  /** Lista todos os veículos com modelo, marca, categoria e situação. */
  async listarVeiculosCompletos(): Promise<VeiculoCompleto[]> {
    const [veiculos, modelos, marcas, categorias, locacoes, manutencoes] = await Promise.all([
      veiculoService.listar(),
      modeloService.listar(),
      marcaService.listar(),
      categoriaService.listar(),
      locacaoService.listar(),
      manutencaoService.listar(),
    ]);
    const modelosMap = porId(modelos);
    const marcasMap = porId(marcas);
    const categoriasMap = porId(categorias);

    return veiculos.map((veiculo) => {
      const modelo = modelosMap.get(veiculo.modeloId);
      return {
        veiculo,
        modelo,
        marca: modelo ? marcasMap.get(modelo.marcaId) : undefined,
        categoria: modelo ? categoriasMap.get(modelo.categoriaId) : undefined,
        situacao: calcularSituacao(veiculo.id ?? "", locacoes, manutencoes),
      };
    });
  },

  async buscarVeiculoCompleto(id: string): Promise<VeiculoCompleto | undefined> {
    const todos = await frotaService.listarVeiculosCompletos();
    return todos.find((v) => v.veiculo.id === id);
  },

  /** Ranking dos modelos mais alugados (locações canceladas não contam). */
  async rankingMaisAlugados(): Promise<ModeloRanking[]> {
    const [veiculos, modelos, marcas, categorias, locacoes, manutencoes] = await Promise.all([
      veiculoService.listar(),
      modeloService.listar(),
      marcaService.listar(),
      categoriaService.listar(),
      locacaoService.listar(),
      manutencaoService.listar(),
    ]);
    const veiculosMap = porId(veiculos);
    const marcasMap = porId(marcas);
    const categoriasMap = porId(categorias);
    const contagem = new Map<string, { total: number; receita: number }>();

    locacoes
      .filter((l) => l.status !== "CANCELADA")
      .forEach((l) => {
        const modeloId = veiculosMap.get(l.veiculoId)?.modeloId;
        if (!modeloId) return;
        const atual = contagem.get(modeloId) ?? { total: 0, receita: 0 };
        contagem.set(modeloId, { total: atual.total + 1, receita: atual.receita + l.valorTotal });
      });

    return modelos
      .filter((m) => contagem.has(m.id ?? ""))
      .map((modelo) => {
        const dados = contagem.get(modelo.id ?? "") ?? { total: 0, receita: 0 };
        const doModelo = veiculos.filter((v) => v.modeloId === modelo.id);
        const disponivel = doModelo.find((v) => calcularSituacao(v.id ?? "", locacoes, manutencoes) === "DISPONIVEL");
        return {
          modelo,
          marca: marcasMap.get(modelo.marcaId),
          categoria: categoriasMap.get(modelo.categoriaId),
          totalLocacoes: dados.total,
          receita: dados.receita,
          veiculoDisponivelId: disponivel?.id,
          veiculoId: doModelo[0]?.id,
        };
      })
      .sort((a, b) => b.totalLocacoes - a.totalLocacoes || b.receita - a.receita);
  },
};
