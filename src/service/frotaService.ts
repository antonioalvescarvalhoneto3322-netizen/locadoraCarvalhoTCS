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

/** O veículo já "montado": junto com o modelo, a marca, a classe e a situação.
 * No db.json essas informações ficam separadas; aqui elas chegam prontas pra tela. */
export interface VeiculoCompleto {
  veiculo: Veiculo;
  modelo?: Modelo;
  marca?: Marca;
  categoria?: Categoria;
  situacao: SituacaoVeiculo;
}

/** Uma posição do ranking dos mais alugados. */
export interface ModeloRanking {
  modelo: Modelo;
  marca?: Marca;
  categoria?: Categoria;
  totalLocacoes: number;
  receita: number;
  /** Um carro desse modelo que está livre agora (o clique no ranking leva pra alugar ele). */
  veiculoDisponivelId?: string;
  /** Qualquer carro desse modelo, pra abrir os detalhes quando nenhum está livre. */
  veiculoId?: string;
}

/** RF16: descobre a situação do carro olhando as locações e as manutenções.
 * A situação não fica salva em lugar nenhum: é calculada na hora. Assim nunca fica
 * desatualizada (ex.: finalizou a locação, o carro já volta a aparecer como disponível). */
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
  /** Busca a frota inteira já "montada". As 6 buscas na API são feitas ao mesmo tempo
   * (Promise.all), o que é bem mais rápido do que uma depois da outra. */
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

  /** Monta o ranking: conta quantas vezes cada modelo foi alugado e quanto rendeu.
   * Locação cancelada não entra na conta. Empate é decidido pela receita. */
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
