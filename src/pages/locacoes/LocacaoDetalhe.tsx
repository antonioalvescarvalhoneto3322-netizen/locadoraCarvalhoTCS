import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { Alert, type AlertType } from "../../components/Alert";
import { Button } from "../../components/Button";
import { CarImage } from "../../components/CarImage";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Loading } from "../../components/Loading";
import { Modal } from "../../components/Modal";
import { PageHeader } from "../../components/PageHeader";
import { Select } from "../../components/Select";
import { StatusBadge } from "../../components/StatusBadge";
import { Table, type TableColumn } from "../../components/Table";
import type { EstadoNavegacao } from "../../hooks/useCrudList";
import { calcularDiarias } from "../../models/Locacao";
import {
  formaPagamentoLabel,
  pagamentoInicial,
  statusPagamentoLabel,
  tipoPagamentoLabel,
  totalPago,
  type FormaPagamento,
  type Pagamento,
  type StatusPagamento,
  type TipoPagamento,
} from "../../models/Pagamento";
import { tipoVistoriaLabel, type Vistoria } from "../../models/Vistoria";
import { mensagemErro } from "../../service/api";
import { locacaoProcessoService, type LocacaoDetalhada } from "../../service/locacaoProcessoService";
import { pagamentoService } from "../../service/pagamentoService";
import { agoraLocal, formatarData, formatarKm, formatarMoeda } from "../../utils/formatadores";

function opcoes<K extends string>(labels: Record<K, string>) {
  return (Object.keys(labels) as K[]).map((k) => ({ value: k, label: labels[k] }));
}

const colunasVistoria: TableColumn<Vistoria>[] = [
  { header: "Tipo", render: (v) => <span className="fw-semibold">{tipoVistoriaLabel[v.tipo]}</span> },
  { header: "Data", render: (v) => formatarData(v.data), className: "text-nowrap" },
  { header: "Km", render: (v) => formatarKm(v.km), className: "text-nowrap" },
  { header: "Combustível", render: (v) => v.nivelCombustivel },
  { header: "Observações", render: (v) => v.observacoes || "—", className: "d-none d-md-table-cell text-secondary" },
];

const colunasPagamento: TableColumn<Pagamento>[] = [
  { header: "Data", render: (p) => formatarData(p.data), className: "text-nowrap" },
  { header: "Tipo", render: (p) => tipoPagamentoLabel[p.tipo] },
  { header: "Forma", render: (p) => formaPagamentoLabel[p.forma], className: "d-none d-sm-table-cell" },
  { header: "Valor", render: (p) => formatarMoeda(p.valor), className: "text-nowrap" },
  { header: "Status", render: (p) => <StatusBadge status={p.status} /> },
];

function Linha({ rotulo, valor }: { rotulo: string; valor: ReactNode }) {
  return (
    <div className="d-flex justify-content-between gap-3 py-1 border-bottom border-secondary-subtle">
      <span className="text-secondary">{rotulo}</span>
      <span className="text-end">{valor}</span>
    </div>
  );
}

export function LocacaoDetalhe() {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [detalhe, setDetalhe] = useState<LocacaoDetalhada | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [aviso, setAviso] = useState<{ type: AlertType; message: string } | null>(() => {
    const sucesso = (location.state as EstadoNavegacao | null)?.sucesso;
    return sucesso ? { type: "success", message: sucesso } : null;
  });
  const [novoPagamento, setNovoPagamento] = useState<Pagamento>({ ...pagamentoInicial, data: agoraLocal(), locacaoId: id });
  const [salvandoPagamento, setSalvandoPagamento] = useState(false);
  const [pagamentoExcluir, setPagamentoExcluir] = useState<Pagamento | null>(null);
  const [confirmarCancelamento, setConfirmarCancelamento] = useState(false);
  const [processando, setProcessando] = useState(false);

  const carregar = useCallback(async () => {
    try {
      setDetalhe(await locacaoProcessoService.detalhar(id));
    } catch (e) {
      setAviso({ type: "danger", message: mensagemErro(e) });
    } finally {
      setCarregando(false);
    }
  }, [id]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  if (carregando) return <Loading />;
  if (!detalhe) {
    return (
      <>
        {aviso && <Alert {...aviso} />}
        <Link to="/locacoes" className="btn btn-outline-warning">Voltar para locações</Link>
      </>
    );
  }

  const { locacao, cliente, veiculo, modelo, marca, categoria, contrato, vistorias, pagamentos, notaFiscal } = detalhe;
  const pago = totalPago(pagamentos);
  const saldo = Math.max(0, locacao.valorTotal - pago);
  const fimPeriodo = locacao.dataDevolucaoReal ?? locacao.dataDevolucaoPrevista;

  const executar = async (acao: () => Promise<unknown>, sucesso: string) => {
    setProcessando(true);
    try {
      await acao();
      await carregar();
      setAviso({ type: "success", message: sucesso });
    } catch (e) {
      setAviso({ type: "warning", message: mensagemErro(e) });
    } finally {
      setProcessando(false);
    }
  };

  // RF12: uma locação pode ter vários pagamentos (caução, parcelas, saldo...).
  const adicionarPagamento = async () => {
    if (!(novoPagamento.valor > 0)) {
      setAviso({ type: "warning", message: "Informe um valor de pagamento maior que zero." });
      return;
    }
    setSalvandoPagamento(true);
    await executar(() => pagamentoService.criar({ ...novoPagamento, locacaoId: id }), "Pagamento registrado.");
    setNovoPagamento({ ...pagamentoInicial, data: agoraLocal(), locacaoId: id, tipo: "SALDO" });
    setSalvandoPagamento(false);
  };

  return (
    <>
      <PageHeader
        title={`Locação #${locacao.id}`}
        icon="file-earmark-text"
        subtitle={`${formatarData(locacao.dataRetirada)} até ${formatarData(fimPeriodo)} · ${calcularDiarias(locacao.dataRetirada, fimPeriodo)} diária(s)`}
        actions={
          <>
            <StatusBadge status={locacao.status} />
            {locacao.status === "ABERTA" && (
              <>
                <Button label="Registrar devolução" variant="warning" icon="box-arrow-in-down" onClick={() => navigate(`/locacoes/${id}/devolucao`)} />
                <Button label="Cancelar locação" variant="outline-danger" icon="x-circle" onClick={() => setConfirmarCancelamento(true)} />
              </>
            )}
            <Button label="Voltar" variant="outline-secondary" icon="arrow-left" onClick={() => navigate("/locacoes")} />
          </>
        }
      />
      {aviso && <Alert {...aviso} onClose={() => setAviso(null)} />}

      <div className="row g-4">
        {/* As quatro caixinhas do topo: total, pago, saldo e km rodados */}
        <div className="col-12">
          <div className="row g-3 text-center">
            {[
              { rotulo: "Valor total", valor: formatarMoeda(locacao.valorTotal), destaque: true },
              { rotulo: "Total pago", valor: formatarMoeda(pago), destaque: false },
              { rotulo: "Saldo a pagar", valor: formatarMoeda(saldo), destaque: false },
              { rotulo: "Km rodados", valor: locacao.kmDevolucao !== undefined ? formatarKm(locacao.kmDevolucao - locacao.kmRetirada) : "—", destaque: false },
            ].map((item) => (
              <div key={item.rotulo} className="col-6 col-md-3">
                <div className={`border rounded-3 p-3 h-100 ${item.destaque ? "border-warning" : "border-secondary-subtle"}`}>
                  <div className="small text-secondary text-uppercase">{item.rotulo}</div>
                  <div className={`fs-5 fw-bold ${item.destaque ? "text-warning" : ""}`}>{item.valor}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="col-md-6 col-xl-4">
          <Card title="Cliente" icon="person">
            {cliente ? (
              <>
                <h3 className="h5">{cliente.nome}</h3>
                <Linha rotulo="CPF" valor={cliente.cpf} />
                <Linha rotulo="CNH" valor={`${cliente.cnh} (até ${formatarData(cliente.validadeCnh)})`} />
                <Linha rotulo="Telefone" valor={cliente.telefone || "—"} />
                <Linha rotulo="E-mail" valor={cliente.email || "—"} />
              </>
            ) : (
              <p className="text-secondary">Cliente não encontrado.</p>
            )}
          </Card>
        </div>

        <div className="col-md-6 col-xl-4">
          <Card title="Veículo" icon="car-front">
            <CarImage src={modelo?.imagemUrl} alt={modelo?.nome ?? ""} className="rounded mb-3" />
            <div className="small text-warning text-uppercase fw-semibold">
              {marca?.nome} · {categoria?.nome}
            </div>
            <h3 className="h5">
              <Link to={`/frota/${veiculo?.id}`} className="link-light link-underline-opacity-0">{modelo?.nome}</Link>
            </h3>
            <Linha rotulo="Placa" valor={veiculo?.placa} />
            <Linha rotulo="Potência" valor={`${modelo?.potenciaCv ?? 0} cv`} />
            <Linha rotulo="Diária" valor={formatarMoeda(categoria?.valorLocacao ?? 0)} />
          </Card>
        </div>

        <div className="col-md-12 col-xl-4">
          <Card title="Contrato" icon="file-earmark-check">
            {contrato ? (
              <>
                <Linha rotulo="Número" valor={<span className="font-monospace fw-bold text-warning">{contrato.numero}</span>} />
                <Linha rotulo="Emissão" valor={formatarData(contrato.dataEmissao)} />
                <div className="small text-secondary mt-3" style={{ whiteSpace: "pre-line" }}>{contrato.termos}</div>
              </>
            ) : (
              <p className="text-secondary">Contrato não encontrado.</p>
            )}
          </Card>
        </div>

        <div className="col-12">
          <Card title="Vistorias" icon="clipboard-check">
            <Table columns={colunasVistoria} data={vistorias} getKey={(v) => v.id ?? v.tipo} emptyMessage="Nenhuma vistoria registrada." />
          </Card>
        </div>

        <div className="col-lg-8">
          <Card title="Pagamentos" icon="cash-coin">
            <Table
              columns={colunasPagamento}
              data={pagamentos}
              getKey={(p) => p.id ?? p.data}
              onDelete={setPagamentoExcluir}
              emptyMessage="Nenhum pagamento registrado."
            />
            {locacao.status !== "CANCELADA" && (
              <div className="border-top border-secondary-subtle mt-3 pt-3">
                <h3 className="h6 text-warning mb-3">Registrar pagamento</h3>
                <div className="row">
                  <div className="col-sm-6 col-lg-4">
                    <Input label="Data" name="dataPagamento" type="datetime-local" value={novoPagamento.data} onChange={(v) => setNovoPagamento({ ...novoPagamento, data: v })} />
                  </div>
                  <div className="col-sm-6 col-lg-4">
                    <Input label="Valor (R$)" name="valorPagamento" type="number" min={0} step="0.01" value={novoPagamento.valor} onChange={(v) => setNovoPagamento({ ...novoPagamento, valor: Number(v) })} help={saldo > 0 ? `Saldo: ${formatarMoeda(saldo)}` : undefined} />
                  </div>
                  <div className="col-sm-6 col-lg-4">
                    <Select label="Tipo" name="tipoPagamento" value={novoPagamento.tipo} options={opcoes(tipoPagamentoLabel)} onChange={(v) => setNovoPagamento({ ...novoPagamento, tipo: v as TipoPagamento })} />
                  </div>
                  <div className="col-sm-6 col-lg-4">
                    <Select label="Forma" name="formaPagamento" value={novoPagamento.forma} options={opcoes(formaPagamentoLabel)} onChange={(v) => setNovoPagamento({ ...novoPagamento, forma: v as FormaPagamento })} />
                  </div>
                  <div className="col-sm-6 col-lg-4">
                    <Select label="Status" name="statusPagamento" value={novoPagamento.status} options={opcoes(statusPagamentoLabel)} onChange={(v) => setNovoPagamento({ ...novoPagamento, status: v as StatusPagamento })} />
                  </div>
                  <div className="col-lg-4 d-flex align-items-end mb-3 gap-2">
                    <Button label="Saldo" variant="outline-light" onClick={() => setNovoPagamento({ ...novoPagamento, valor: saldo, tipo: "SALDO" })} disabled={saldo <= 0} />
                    <Button label="Adicionar" variant="warning" icon="plus-lg" block loading={salvandoPagamento} onClick={() => void adicionarPagamento()} />
                  </div>
                </div>
              </div>
            )}
          </Card>
        </div>

        <div className="col-lg-4">
          <Card title="Nota fiscal" icon="receipt-cutoff">
            {notaFiscal ? (
              <>
                <div className="text-center mb-3">
                  <i className="bi bi-patch-check-fill text-success fs-1" aria-hidden="true" />
                  <div className="fw-semibold">Nota fiscal emitida</div>
                </div>
                <Linha rotulo="Número" valor={<span className="font-monospace fw-bold text-warning">{notaFiscal.numero}</span>} />
                <Linha rotulo="Série" valor={notaFiscal.serie} />
                <Linha rotulo="Emissão" valor={formatarData(notaFiscal.dataEmissao)} />
                <Linha rotulo="Valor" valor={formatarMoeda(notaFiscal.valor)} />
              </>
            ) : locacao.status === "FINALIZADA" ? (
              <>
                <p className="text-secondary">Locação finalizada. A nota fiscal ainda não foi emitida.</p>
                <Button
                  label="Emitir nota fiscal"
                  variant="warning"
                  icon="receipt"
                  block
                  loading={processando}
                  onClick={() => void executar(() => locacaoProcessoService.emitirNotaFiscal(id), "Nota fiscal emitida com sucesso.")}
                />
              </>
            ) : (
              <p className="text-secondary mb-0">
                <i className="bi bi-info-circle me-2" aria-hidden="true" />
                A nota fiscal só pode ser emitida depois que a locação for finalizada.
              </p>
            )}
          </Card>
        </div>
      </div>

      <Modal
        show={Boolean(pagamentoExcluir)}
        title="Excluir pagamento"
        confirmLabel="Excluir"
        onClose={() => setPagamentoExcluir(null)}
        loading={processando}
        onConfirm={() => {
          const alvo = pagamentoExcluir;
          setPagamentoExcluir(null);
          if (alvo?.id) void executar(() => pagamentoService.excluir(alvo.id ?? ""), "Pagamento excluído.");
        }}
      >
        Excluir o pagamento de <strong>{formatarMoeda(pagamentoExcluir?.valor ?? 0)}</strong>?
      </Modal>

      <Modal
        show={confirmarCancelamento}
        title="Cancelar locação"
        confirmLabel="Cancelar locação"
        onClose={() => setConfirmarCancelamento(false)}
        loading={processando}
        onConfirm={() => {
          setConfirmarCancelamento(false);
          void executar(() => locacaoProcessoService.cancelar(id), "Locação cancelada. O veículo voltou a ficar disponível.");
        }}
      >
        Deseja cancelar esta locação? O veículo voltará a ficar disponível.
      </Modal>
    </>
  );
}
