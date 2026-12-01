import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { CarImage } from "../../components/CarImage";
import { Card } from "../../components/Card";
import { CorridaLocacao } from "../../components/CorridaLocacao";
import { Input } from "../../components/Input";
import { Loading } from "../../components/Loading";
import { PageHeader } from "../../components/PageHeader";
import { Select } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import type { EstadoNavegacao } from "../../hooks/useCrudList";
import type { Categoria } from "../../models/Categoria";
import { cnhVencida, type Cliente } from "../../models/Cliente";
import { calcularDiarias, calcularValorLocacao, type Locacao } from "../../models/Locacao";
import { niveisCombustivel, type NivelCombustivel } from "../../models/Vistoria";
import { mensagemErro } from "../../service/api";
import { categoriaService } from "../../service/categoriaService";
import { clienteService } from "../../service/clienteService";
import { frotaService, type VeiculoCompleto } from "../../service/frotaService";
import { locacaoProcessoService, type NovaLocacaoDados } from "../../service/locacaoProcessoService";
import { agoraLocal, formatarData, formatarKm, formatarMoeda, somarDias } from "../../utils/formatadores";

export function LocacaoForm() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [frota, setFrota] = useState<VeiculoCompleto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [classe, setClasse] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [registrada, setRegistrada] = useState<Locacao | null>(null);

  const inicio = agoraLocal();
  const [dados, setDados] = useState<NovaLocacaoDados>({
    clienteId: "",
    veiculoId: params.get("veiculo") ?? "",
    dataRetirada: inicio,
    dataDevolucaoPrevista: somarDias(inicio, 3),
    nivelCombustivel: "CHEIO",
    observacoes: "",
  });

  useEffect(() => {
    Promise.all([clienteService.listar(), frotaService.listarVeiculosCompletos(), categoriaService.listar()])
      .then(([listaClientes, listaFrota, listaCategorias]) => {
        setClientes(listaClientes.sort((a, b) => a.nome.localeCompare(b.nome)));
        setFrota(listaFrota);
        setCategorias(listaCategorias);
        const escolhido = listaFrota.find((v) => v.veiculo.id === params.get("veiculo"));
        if (escolhido?.categoria?.id) setClasse(escolhido.categoria.id);
      })
      .catch((e: unknown) => setErro(mensagemErro(e)))
      .finally(() => setCarregando(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const alterar = <K extends keyof NovaLocacaoDados>(campo: K, valor: NovaLocacaoDados[K]) =>
    setDados((atual) => ({ ...atual, [campo]: valor }));

  // RF07 e RN01: na lista só aparecem carros livres. Locado ou na oficina não entra.
  const disponiveis = useMemo(
    () =>
      frota
        .filter((v) => v.situacao === "DISPONIVEL")
        .filter((v) => !classe || v.categoria?.id === classe)
        .sort((a, b) => (a.modelo?.nome ?? "").localeCompare(b.modelo?.nome ?? "")),
    [frota, classe],
  );
  const selecionado = frota.find((v) => v.veiculo.id === dados.veiculoId);
  const cliente = clientes.find((c) => c.id === dados.clienteId);
  const diaria = selecionado?.categoria?.valorLocacao ?? 0;
  const diarias = calcularDiarias(dados.dataRetirada, dados.dataDevolucaoPrevista);
  const valorPrevisto = calcularValorLocacao(dados.dataRetirada, dados.dataDevolucaoPrevista, diaria); // RF08: recalculado a cada mudança de carro ou de data
  const dataInvalida = Boolean(dados.dataRetirada && dados.dataDevolucaoPrevista) && diarias === 0; // RN02: devolução antes da retirada dá 0 diárias

  const registrar = async () => {
    setErro("");
    setSalvando(true);
    try {
      setRegistrada(await locacaoProcessoService.registrar(dados));
    } catch (e) {
      setErro(mensagemErro(e));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setSalvando(false);
    }
  };

  const aoTerminarCorrida = () => {
    if (!registrada) return;
    const estado: EstadoNavegacao = { sucesso: "Locação registrada! Contrato e vistoria de retirada gerados automaticamente." };
    navigate(`/locacoes/${registrada.id}`, { state: estado });
  };

  if (carregando) return <Loading />;

  return (
    <>
      <PageHeader title="Nova locação" icon="key-fill" subtitle="Escolha o cliente, a classe e um veículo disponível." />
      {erro && <Alert type="danger" message={erro} onClose={() => setErro("")} />}

      <div className="row g-4">
        <div className="col-lg-7">
          <Card title="1. Cliente" icon="person">
            <Select
              label="Cliente"
              name="clienteId"
              value={dados.clienteId}
              placeholder="Selecione o cliente..."
              options={clientes.map((c) => ({
                value: c.id ?? "",
                label: cnhVencida(c) ? `${c.nome} — CNH vencida` : c.nome,
                disabled: cnhVencida(c), // RN03: CNH vencida aparece na lista, mas não dá pra escolher
              }))}
              onChange={(v) => alterar("clienteId", v)}
              required
            />
            {cliente && (
              <div className="small text-secondary">
                CPF {cliente.cpf} · CNH {cliente.cnh} válida até {formatarData(cliente.validadeCnh)}
              </div>
            )}
          </Card>

          <div className="mt-4">
            <Card title="2. Classe e veículo" icon="car-front">
              <div className="d-flex flex-wrap gap-2 mb-3">
                <Button label="Todas" size="sm" variant={classe ? "outline-light" : "warning"} onClick={() => setClasse("")} />
                {categorias.map((c) => (
                  <Button key={c.id} label={c.nome} icon={c.icone} size="sm" variant={classe === c.id ? "warning" : "outline-light"} onClick={() => setClasse(c.id ?? "")} />
                ))}
              </div>
              <Select
                label="Veículo disponível"
                name="veiculoId"
                value={dados.veiculoId}
                placeholder={disponiveis.length ? "Selecione o veículo..." : "Nenhum veículo disponível nesta classe"}
                options={disponiveis.map((v) => ({
                  value: v.veiculo.id ?? "",
                  label: `${v.marca?.nome ?? ""} ${v.modelo?.nome ?? ""} · ${v.veiculo.placa} · ${formatarMoeda(v.categoria?.valorLocacao ?? 0)}/dia`,
                }))}
                onChange={(v) => alterar("veiculoId", v)}
                required
              />
            </Card>
          </div>

          <div className="mt-4">
            <Card title="3. Período" icon="calendar-range">
              <div className="row">
                <div className="col-md-6">
                  <Input label="Retirada" name="dataRetirada" type="datetime-local" value={dados.dataRetirada} onChange={(v) => alterar("dataRetirada", v)} required />
                </div>
                <div className="col-md-6">
                  <Input
                    label="Devolução prevista"
                    name="dataDevolucaoPrevista"
                    type="datetime-local"
                    min={dados.dataRetirada}
                    value={dados.dataDevolucaoPrevista}
                    onChange={(v) => alterar("dataDevolucaoPrevista", v)}
                    error={dataInvalida ? "A devolução deve ser depois da retirada." : undefined}
                    required
                  />
                </div>
              </div>
            </Card>
          </div>

          <div className="mt-4">
            <Card title="4. Vistoria de retirada" icon="clipboard-check">
              <div className="row">
                <div className="col-md-6">
                  <Input label="Km na retirada" name="kmRetirada" type="number" value={selecionado?.veiculo.kmRodado ?? 0} onChange={() => undefined} disabled help="Preenchido com o km atual do veículo." />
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
              <TextArea label="Observações" name="observacoes" value={dados.observacoes} onChange={(v) => alterar("observacoes", v)} placeholder="Riscos, amassados, itens do veículo..." />
            </Card>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="sticky-lg-top" style={{ top: 96 }}>
            <Card title="Resumo" icon="receipt">
              {selecionado ? (
                <>
                  <CarImage src={selecionado.modelo?.imagemUrl} alt={selecionado.modelo?.nome ?? ""} className="rounded mb-3" />
                  <div className="small text-warning text-uppercase fw-semibold">
                    {selecionado.marca?.nome} · {selecionado.categoria?.nome}
                  </div>
                  <h3 className="h5">{selecionado.modelo?.nome}</h3>
                  <div className="row text-center g-2 my-2">
                    <div className="col-4">
                      <div className="border border-secondary-subtle rounded p-2">
                        <div className="fw-bold text-warning">{selecionado.modelo?.potenciaCv} cv</div>
                        <div className="small text-secondary">potência</div>
                      </div>
                    </div>
                    <div className="col-4">
                      <div className="border border-secondary-subtle rounded p-2">
                        <div className="fw-bold">{formatarKm(selecionado.veiculo.kmRodado)}</div>
                        <div className="small text-secondary">rodados</div>
                      </div>
                    </div>
                    <div className="col-4">
                      <div className="border border-secondary-subtle rounded p-2">
                        <div className="fw-bold">{selecionado.veiculo.placa}</div>
                        <div className="small text-secondary">placa</div>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-secondary">Selecione um veículo para ver o resumo.</p>
              )}
              <ul className="list-group list-group-flush my-3">
                <li className="list-group-item bg-transparent d-flex justify-content-between px-0">
                  <span>Diária da classe</span>
                  <span>{formatarMoeda(diaria)}</span>
                </li>
                <li className="list-group-item bg-transparent d-flex justify-content-between px-0">
                  <span>Nº de diárias</span>
                  <span>{diarias}</span>
                </li>
                <li className="list-group-item bg-transparent d-flex justify-content-between px-0 fs-5">
                  <span className="fw-bold">Valor previsto</span>
                  <span className="fw-bold text-warning">{formatarMoeda(valorPrevisto)}</span>
                </li>
              </ul>
              <div className="d-grid gap-2">
                <Button
                  label="Confirmar locação"
                  variant="warning"
                  size="lg"
                  icon="flag-fill"
                  loading={salvando}
                  disabled={!dados.clienteId || !dados.veiculoId || dataInvalida}
                  onClick={() => void registrar()}
                />
                <Button label="Cancelar" variant="outline-secondary" onClick={() => navigate("/locacoes")} />
              </div>
            </Card>
          </div>
        </div>
      </div>

      <CorridaLocacao
        show={Boolean(registrada)}
        message={`Locação #${registrada?.id ?? ""} registrada! Boa viagem!`}
        onFinish={aoTerminarCorrida}
      />
    </>
  );
}
