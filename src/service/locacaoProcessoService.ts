import type { Categoria } from "../models/Categoria";
import { cnhVencida, type Cliente } from "../models/Cliente";
import { termosPadraoContrato, type Contrato } from "../models/Contrato";
import { calcularValorLocacao, type Locacao, type StatusLocacao } from "../models/Locacao";
import type { Marca } from "../models/Marca";
import type { Modelo } from "../models/Modelo";
import type { NotaFiscal } from "../models/NotaFiscal";
import type { Pagamento } from "../models/Pagamento";
import type { Veiculo } from "../models/Veiculo";
import type { NivelCombustivel, Vistoria } from "../models/Vistoria";
import { hojeISO } from "../utils/formatadores";
import { RegraNegocioError } from "./RegraNegocioError";
import { categoriaService } from "./categoriaService";
import { clienteService } from "./clienteService";
import { contratoService } from "./contratoService";
import { calcularSituacao } from "./frotaService";
import { locacaoService } from "./locacaoService";
import { manutencaoService } from "./manutencaoService";
import { marcaService } from "./marcaService";
import { modeloService } from "./modeloService";
import { notaFiscalService } from "./notaFiscalService";
import { pagamentoService } from "./pagamentoService";
import { veiculoService } from "./veiculoService";
import { vistoriaService } from "./vistoriaService";

export interface NovaLocacaoDados {
  clienteId: string;
  veiculoId: string;
  dataRetirada: string;
  dataDevolucaoPrevista: string;
  nivelCombustivel: NivelCombustivel;
  observacoes: string;
}

export interface DevolucaoDados {
  dataDevolucaoReal: string;
  kmDevolucao: number;
  nivelCombustivel: NivelCombustivel;
  observacoes: string;
}

/** Tudo o que a tela de detalhes da locação mostra, reunido num objeto só (RF15). */
export interface LocacaoDetalhada {
  locacao: Locacao;
  cliente?: Cliente;
  veiculo?: Veiculo;
  modelo?: Modelo;
  marca?: Marca;
  categoria?: Categoria;
  contrato?: Contrato;
  vistorias: Vistoria[];
  pagamentos: Pagamento[];
  notaFiscal?: NotaFiscal;
}

/** Uma linha da lista de locações, já com o nome do cliente e do carro (RF14). */
export interface LocacaoResumo {
  id: string;
  locacao: Locacao;
  clienteNome: string;
  veiculoDescricao: string;
}


/** Cria o próximo número de contrato ou de nota, tipo CTR-2026-00032.
 * Se por acaso o número já existir, tenta o seguinte até achar um livre. */
function proximoNumero(prefixo: string, existentes: string[]): string {
  const ano = new Date().getFullYear();
  let seq = existentes.length + 1;
  let numero = "";
  do {
    numero = `${prefixo}-${ano}-${String(seq).padStart(5, "0")}`;
    seq++;
  } while (existentes.includes(numero));
  return numero;
}

async function valorDiariaDoVeiculo(veiculo: Veiculo): Promise<number> {
  const modelo = await modeloService.buscarPorId(veiculo.modeloId);
  const categoria = await categoriaService.buscarPorId(modelo.categoriaId);
  return categoria.valorLocacao;
}

async function semErro<T>(promessa: Promise<T>): Promise<T | undefined> {
  try {
    return await promessa;
  } catch {
    return undefined;
  }
}

export const locacaoProcessoService = {
  /** Quanto custa a diária desse carro. O caminho é: veículo → modelo → classe. */
  async valorDiaria(veiculoId: string): Promise<number> {
    return valorDiariaDoVeiculo(await veiculoService.buscarPorId(veiculoId));
  },

  /** O coração do sistema: registra uma locação nova.
   * Primeiro confere todas as regras; se estiver tudo certo, cria a locação,
   * o contrato e a vistoria de retirada (RF07, RF08, RF09 e RF10). */
  async registrar(dados: NovaLocacaoDados): Promise<Locacao> {
    if (!dados.clienteId) throw new RegraNegocioError("Selecione o cliente.");
    if (!dados.veiculoId) throw new RegraNegocioError("Selecione o veículo.");
    if (!dados.dataRetirada || !dados.dataDevolucaoPrevista) {
      throw new RegraNegocioError("Informe a data de retirada e a data de devolução prevista.");
    }
    // RN02: não dá pra devolver antes de retirar
    if (new Date(dados.dataDevolucaoPrevista) <= new Date(dados.dataRetirada)) {
      throw new RegraNegocioError(
        "A data de devolução prevista deve ser posterior à data de retirada.",
      );
    }

    const [cliente, veiculo, locacoes, manutencoes] = await Promise.all([
      clienteService.buscarPorId(dados.clienteId),
      veiculoService.buscarPorId(dados.veiculoId),
      locacaoService.listar(),
      manutencaoService.listar(),
    ]);

    // RN03: com a CNH vencida, não aluga
    if (cnhVencida(cliente, new Date(dados.dataRetirada))) {
      throw new RegraNegocioError(
        `A CNH de ${cliente.nome} está vencida. Não é possível registrar a locação.`,
      );
    }
    // RN01: carro que já está alugado não pode ser alugado de novo.
    // E carro na oficina também não, por motivo óbvio.
    const situacao = calcularSituacao(veiculo.id ?? "", locacoes, manutencoes);
    if (situacao === "LOCADO") {
      throw new RegraNegocioError("Este veículo já possui uma locação em aberto.");
    }
    if (situacao === "MANUTENCAO") {
      throw new RegraNegocioError("Este veículo está em manutenção e não pode ser locado.");
    }

    // RF08: calcula o valor previsto e cria a locação
    const valorDiaria = await valorDiariaDoVeiculo(veiculo);
    const locacao = await locacaoService.criar({
      dataRetirada: dados.dataRetirada,
      dataDevolucaoPrevista: dados.dataDevolucaoPrevista,
      kmRetirada: veiculo.kmRodado,
      valorTotal: calcularValorLocacao(dados.dataRetirada, dados.dataDevolucaoPrevista, valorDiaria),
      status: "ABERTA",
      clienteId: dados.clienteId,
      veiculoId: dados.veiculoId,
    });
    const locacaoId = locacao.id ?? "";

    // RF09: todo aluguel tem o seu contrato, com número único
    const contratos = await contratoService.listar();
    await contratoService.criar({
      numero: proximoNumero("CTR", contratos.map((c) => c.numero)),
      dataEmissao: hojeISO(),
      termos: termosPadraoContrato,
      locacaoId,
    });

    // RF10: registra como o carro saiu (km, combustível e observações)
    await vistoriaService.criar({
      tipo: "RETIRADA",
      data: dados.dataRetirada,
      km: veiculo.kmRodado,
      nivelCombustivel: dados.nivelCombustivel,
      observacoes: dados.observacoes,
      locacaoId,
    });

    return locacao;
  },

  /** RF11: o carro voltou. Registra a vistoria de devolução, recalcula o valor
   * pela data real (atrasou, paga mais diária) e atualiza o km do carro. */
  async finalizar(locacaoId: string, dados: DevolucaoDados): Promise<Locacao> {
    const locacao = await locacaoService.buscarPorId(locacaoId);
    if (locacao.status !== "ABERTA") {
      throw new RegraNegocioError("Somente locações abertas podem ser finalizadas.");
    }
    if (!dados.dataDevolucaoReal) throw new RegraNegocioError("Informe a data de devolução real.");
    if (new Date(dados.dataDevolucaoReal) <= new Date(locacao.dataRetirada)) {
      throw new RegraNegocioError("A data de devolução real deve ser posterior à data de retirada.");
    }
    if (!dados.kmDevolucao) throw new RegraNegocioError("Informe o km de devolução.");
    // RN04: o carro não pode voltar com menos km do que saiu
    if (dados.kmDevolucao < locacao.kmRetirada) {
      throw new RegraNegocioError(
        `O km de devolução (${dados.kmDevolucao}) não pode ser menor que o km de retirada (${locacao.kmRetirada}).`,
      );
    }

    const veiculo = await veiculoService.buscarPorId(locacao.veiculoId);
    const valorDiaria = await valorDiariaDoVeiculo(veiculo);

    const atualizada = await locacaoService.atualizar(locacaoId, {
      ...locacao,
      dataDevolucaoReal: dados.dataDevolucaoReal,
      kmDevolucao: dados.kmDevolucao,
      valorTotal: calcularValorLocacao(locacao.dataRetirada, dados.dataDevolucaoReal, valorDiaria),
      status: "FINALIZADA",
    });

    await vistoriaService.criar({
      tipo: "DEVOLUCAO",
      data: dados.dataDevolucaoReal,
      km: dados.kmDevolucao,
      nivelCombustivel: dados.nivelCombustivel,
      observacoes: dados.observacoes,
      locacaoId,
    });

    await veiculoService.atualizar(veiculo.id ?? "", { ...veiculo, kmRodado: dados.kmDevolucao });
    return atualizada;
  },

  async cancelar(locacaoId: string): Promise<Locacao> {
    const locacao = await locacaoService.buscarPorId(locacaoId);
    if (locacao.status !== "ABERTA") {
      throw new RegraNegocioError("Somente locações abertas podem ser canceladas.");
    }
    return locacaoService.atualizar(locacaoId, { ...locacao, status: "CANCELADA" });
  },

  /** RF13 e RN05: emite a nota fiscal. Só vale pra locação finalizada,
   * e cada locação pode ter uma nota só. */
  async emitirNotaFiscal(locacaoId: string): Promise<NotaFiscal> {
    const locacao = await locacaoService.buscarPorId(locacaoId);
    if (locacao.status !== "FINALIZADA") {
      throw new RegraNegocioError("A nota fiscal só pode ser emitida para locações finalizadas.");
    }
    const notas = await notaFiscalService.listar();
    if (notas.some((n) => n.locacaoId === locacaoId)) {
      throw new RegraNegocioError("Esta locação já possui nota fiscal emitida.");
    }
    return notaFiscalService.criar({
      numero: proximoNumero("NF", notas.map((n) => n.numero)),
      serie: "1",
      dataEmissao: hojeISO(),
      valor: locacao.valorTotal,
      locacaoId,
    });
  },

  /** RF15: junta tudo sobre uma locação pra tela de detalhes.
   * Se algum dado ligado foi apagado (ex.: o cliente), a tela abre mesmo assim. */
  async detalhar(locacaoId: string): Promise<LocacaoDetalhada> {
    const locacao = await locacaoService.buscarPorId(locacaoId);
    const [cliente, veiculo, contratos, vistorias, pagamentos, notas] = await Promise.all([
      semErro(clienteService.buscarPorId(locacao.clienteId)),
      semErro(veiculoService.buscarPorId(locacao.veiculoId)),
      contratoService.filtrar({ locacaoId }),
      vistoriaService.filtrar({ locacaoId }),
      pagamentoService.filtrar({ locacaoId }),
      notaFiscalService.filtrar({ locacaoId }),
    ]);
    const modelo = veiculo ? await semErro(modeloService.buscarPorId(veiculo.modeloId)) : undefined;
    const marca = modelo ? await semErro(marcaService.buscarPorId(modelo.marcaId)) : undefined;
    const categoria = modelo
      ? await semErro(categoriaService.buscarPorId(modelo.categoriaId))
      : undefined;

    return {
      locacao,
      cliente,
      veiculo,
      modelo,
      marca,
      categoria,
      contrato: contratos[0],
      vistorias: [...vistorias].sort((a, b) => a.data.localeCompare(b.data)),
      pagamentos: [...pagamentos].sort((a, b) => a.data.localeCompare(b.data)),
      notaFiscal: notas[0],
    };
  },

  /** RF14: a lista de locações, com filtro por status e por cliente.
   * As mais recentes aparecem primeiro. */
  async listarResumo(filtro: {
    status?: StatusLocacao;
    clienteId?: string;
  }): Promise<LocacaoResumo[]> {
    const [locacoes, clientes, veiculos, modelos] = await Promise.all([
      locacaoService.listar(),
      clienteService.listar(),
      veiculoService.listar(),
      modeloService.listar(),
    ]);
    return locacoes
      .filter((l) => !filtro.status || l.status === filtro.status)
      .filter((l) => !filtro.clienteId || l.clienteId === filtro.clienteId)
      .sort((a, b) => b.dataRetirada.localeCompare(a.dataRetirada))
      .map((locacao) => {
        const veiculo = veiculos.find((v) => v.id === locacao.veiculoId);
        const modelo = modelos.find((m) => m.id === veiculo?.modeloId);
        return {
          id: locacao.id ?? "",
          locacao,
          clienteNome: clientes.find((c) => c.id === locacao.clienteId)?.nome ?? "—",
          veiculoDescricao: veiculo ? `${modelo?.nome ?? "?"} · ${veiculo.placa}` : "—",
        };
      });
  },
};
