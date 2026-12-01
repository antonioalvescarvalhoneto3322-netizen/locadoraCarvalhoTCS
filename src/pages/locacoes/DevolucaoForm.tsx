import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { FormLayout } from "../../components/FormLayout";
import { Input } from "../../components/Input";
import { PageHeader } from "../../components/PageHeader";
import { Select } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import type { EstadoNavegacao } from "../../hooks/useCrudList";
import { calcularDiarias, calcularValorLocacao } from "../../models/Locacao";
import { niveisCombustivel, type NivelCombustivel } from "../../models/Vistoria";
import { mensagemErro } from "../../service/api";
import { locacaoProcessoService, type DevolucaoDados, type LocacaoDetalhada } from "../../service/locacaoProcessoService";
import { agoraLocal, formatarData, formatarKm, formatarMoeda } from "../../utils/formatadores";

export function DevolucaoForm() {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [detalhe, setDetalhe] = useState<LocacaoDetalhada | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [dados, setDados] = useState<DevolucaoDados>({
    dataDevolucaoReal: agoraLocal(),
    kmDevolucao: 0,
    nivelCombustivel: "CHEIO",
    observacoes: "",
  });

  useEffect(() => {
    locacaoProcessoService
      .detalhar(id)
      .then(setDetalhe)
      .catch((e: unknown) => setErro(mensagemErro(e)))
      .finally(() => setCarregando(false));
  }, [id]);

  const alterar = <K extends keyof DevolucaoDados>(campo: K, valor: DevolucaoDados[K]) =>
    setDados((atual) => ({ ...atual, [campo]: valor }));

  const locacao = detalhe?.locacao;
  const diaria = detalhe?.categoria?.valorLocacao ?? 0;
  const diarias = locacao ? calcularDiarias(locacao.dataRetirada, dados.dataDevolucaoReal) : 0;
  const novoValor = locacao ? calcularValorLocacao(locacao.dataRetirada, dados.dataDevolucaoReal, diaria) : 0;
  const kmInvalido = locacao ? dados.kmDevolucao > 0 && dados.kmDevolucao < locacao.kmRetirada : false; // RN04: só reclama depois que a pessoa digitou alguma coisa

  const finalizar = async () => {
    setErro("");
    setSalvando(true);
    try {
      await locacaoProcessoService.finalizar(id, dados);
      const estado: EstadoNavegacao = { sucesso: "Devolução registrada e locação finalizada. O km do veículo foi atualizado." };
      navigate(`/locacoes/${id}`, { state: estado });
    } catch (e) {
      setErro(mensagemErro(e));
    } finally {
      setSalvando(false);
    }
  };

  return (
    <>
      <PageHeader
        title={`Devolução da locação #${id}`}
        icon="box-arrow-in-down"
        subtitle={detalhe ? `${detalhe.cliente?.nome ?? ""} · ${detalhe.marca?.nome ?? ""} ${detalhe.modelo?.nome ?? ""} (${detalhe.veiculo?.placa ?? ""})` : undefined}
      />
      {locacao && locacao.status !== "ABERTA" ? (
        <Alert type="warning" message={`Esta locação está ${locacao.status.toLowerCase()} e não pode receber devolução.`} />
      ) : (
        <FormLayout
          title="Vistoria de devolução"
          icon="clipboard-check"
          onSubmit={() => void finalizar()}
          onCancel={() => navigate(`/locacoes/${id}`)}
          salvando={salvando}
          carregando={carregando}
          erroGeral={erro}
          submitLabel="Finalizar locação"
        >
          {locacao && (
            <div className="row g-2 text-center mb-4">
              <div className="col-6 col-md-3">
                <div className="border border-secondary-subtle rounded p-2 h-100">
                  <div className="small text-secondary">Retirada</div>
                  <div className="fw-semibold">{formatarData(locacao.dataRetirada)}</div>
                </div>
              </div>
              <div className="col-6 col-md-3">
                <div className="border border-secondary-subtle rounded p-2 h-100">
                  <div className="small text-secondary">Prevista</div>
                  <div className="fw-semibold">{formatarData(locacao.dataDevolucaoPrevista)}</div>
                </div>
              </div>
              <div className="col-6 col-md-3">
                <div className="border border-secondary-subtle rounded p-2 h-100">
                  <div className="small text-secondary">Km retirada</div>
                  <div className="fw-semibold">{formatarKm(locacao.kmRetirada)}</div>
                </div>
              </div>
              <div className="col-6 col-md-3">
                <div className="border border-warning rounded p-2 h-100">
                  <div className="small text-secondary">Valor recalculado</div>
                  <div className="fw-bold text-warning">{formatarMoeda(novoValor)}</div>
                  <div className="small text-secondary">{diarias} diária(s)</div>
                </div>
              </div>
            </div>
          )}
          <div className="row">
            <div className="col-md-6">
              <Input label="Data de devolução real" name="dataDevolucaoReal" type="datetime-local" value={dados.dataDevolucaoReal} min={locacao?.dataRetirada} onChange={(v) => alterar("dataDevolucaoReal", v)} required />
            </div>
            <div className="col-md-6">
              <Input
                label="Km na devolução"
                name="kmDevolucao"
                type="number"
                min={locacao?.kmRetirada}
                placeholder={locacao ? `mínimo ${formatarKm(locacao.kmRetirada)}` : undefined}
                help="Km mostrado no painel do carro na devolução."
                value={dados.kmDevolucao}
                onChange={(v) => alterar("kmDevolucao", Number(v))}
                error={kmInvalido ? `Não pode ser menor que o km de retirada (${formatarKm(locacao?.kmRetirada ?? 0)}).` : undefined}
                icon="speedometer2"
                required
              />
            </div>
            <div className="col-md-6">
              <Select
                label="Nível de combustível"
                name="nivelCombustivel"
                value={dados.nivelCombustivel}
                options={niveisCombustivel.map((n) => ({ value: n, label: n === "CHEIO" ? "Cheio" : n === "VAZIO" ? "Reserva" : n }))}
                onChange={(v) => alterar("nivelCombustivel", v as NivelCombustivel)}
              />
            </div>
          </div>
          <TextArea label="Observações" name="observacoes" value={dados.observacoes} onChange={(v) => alterar("observacoes", v)} placeholder="Estado do veículo na devolução..." />
        </FormLayout>
      )}
    </>
  );
}
