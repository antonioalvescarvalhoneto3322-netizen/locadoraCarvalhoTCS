import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Loading } from "../../components/Loading";
import { PageHeader } from "../../components/PageHeader";
import { Select, type SelectOption } from "../../components/Select";
import { StatusBadge } from "../../components/StatusBadge";
import { Table, type TableColumn } from "../../components/Table";
import type { EstadoNavegacao } from "../../hooks/useCrudList";
import { statusLocacaoLabel, type StatusLocacao } from "../../models/Locacao";
import { mensagemErro } from "../../service/api";
import { clienteService } from "../../service/clienteService";
import { locacaoProcessoService, type LocacaoResumo } from "../../service/locacaoProcessoService";
import { formatarData, formatarMoeda } from "../../utils/formatadores";

const opcoesStatus = (Object.keys(statusLocacaoLabel) as StatusLocacao[]).map((s) => ({
  value: s,
  label: statusLocacaoLabel[s],
}));

const colunas: TableColumn<LocacaoResumo>[] = [
  { header: "#", render: (l) => l.id, className: "text-secondary" },
  { header: "Cliente", render: (l) => <span className="fw-semibold">{l.clienteNome}</span> },
  { header: "Veículo", render: (l) => l.veiculoDescricao, className: "d-none d-md-table-cell" },
  { header: "Retirada", render: (l) => formatarData(l.locacao.dataRetirada), className: "text-nowrap d-none d-lg-table-cell" },
  {
    header: "Devolução",
    render: (l) =>
      l.locacao.dataDevolucaoReal ? (
        formatarData(l.locacao.dataDevolucaoReal)
      ) : (
        <span className="text-secondary">prev. {formatarData(l.locacao.dataDevolucaoPrevista)}</span>
      ),
    className: "text-nowrap d-none d-lg-table-cell",
  },
  { header: "Valor", render: (l) => formatarMoeda(l.locacao.valorTotal), className: "text-nowrap" },
  { header: "Status", render: (l) => <StatusBadge status={l.locacao.status} /> },
];

export function LocacaoList() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const status = (params.get("status") ?? "") as StatusLocacao | "";
  const clienteId = params.get("cliente") ?? "";

  const [locacoes, setLocacoes] = useState<LocacaoResumo[]>([]);
  const [clientes, setClientes] = useState<SelectOption[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const sucesso = (location.state as EstadoNavegacao | null)?.sucesso ?? "";

  useEffect(() => {
    clienteService
      .listar()
      .then((lista) => setClientes(lista.sort((a, b) => a.nome.localeCompare(b.nome)).map((c) => ({ value: c.id ?? "", label: c.nome }))))
      .catch(() => setClientes([]));
  }, []);

  // RF14: toda vez que o status ou o cliente do filtro muda, buscamos a lista de novo.
  // Os filtros ficam na URL, então o F5 não perde o que você escolheu.
  useEffect(() => {
    locacaoProcessoService
      .listarResumo({ status: status || undefined, clienteId: clienteId || undefined })
      .then((lista) => {
        setLocacoes(lista);
        setErro("");
      })
      .catch((e: unknown) => setErro(mensagemErro(e)))
      .finally(() => setCarregando(false));
  }, [status, clienteId]);

  const alterarFiltro = (chave: "status" | "cliente", valor: string) => {
    const novo = new URLSearchParams(params);
    if (valor) novo.set(chave, valor);
    else novo.delete(chave);
    setCarregando(true);
    setParams(novo);
  };

  return (
    <>
      <PageHeader
        title="Locações"
        icon="key"
        subtitle="Acompanhe as locações abertas, finalizadas e canceladas."
        actions={<Button label="Nova locação" variant="warning" icon="plus-lg" onClick={() => navigate("/locacoes/nova")} />}
      />
      {sucesso && <Alert type="success" message={sucesso} />}
      {erro && <Alert type="danger" message={erro} />}
      <div className="row">
        <div className="col-sm-6 col-lg-3">
          <Select label="Status" name="status" value={status} options={opcoesStatus} placeholder="Todos" onChange={(v) => alterarFiltro("status", v)} />
        </div>
        <div className="col-sm-6 col-lg-4">
          <Select label="Cliente" name="cliente" value={clienteId} options={clientes} placeholder="Todos os clientes" onChange={(v) => alterarFiltro("cliente", v)} />
        </div>
        <div className="col-lg-5 d-flex align-items-end justify-content-lg-end mb-3 text-secondary">
          {locacoes.length} locação(ões) · total{" "}
          <span className="text-warning fw-bold ms-1">
            {formatarMoeda(locacoes.filter((l) => l.locacao.status !== "CANCELADA").reduce((s, l) => s + l.locacao.valorTotal, 0))}
          </span>
        </div>
      </div>
      {carregando ? (
        <Loading />
      ) : (
        <Table
          columns={colunas}
          data={locacoes}
          getKey={(l) => l.id}
          emptyMessage="Nenhuma locação encontrada com esses filtros."
          extraActions={(l) => (
            <>
              {l.locacao.status === "ABERTA" && (
                <Button label="Registrar devolução" icon="box-arrow-in-down" size="sm" variant="outline-success" iconOnly onClick={() => navigate(`/locacoes/${l.id}/devolucao`)} />
              )}
              <Button label="Detalhes" icon="eye" size="sm" variant="outline-warning" iconOnly onClick={() => navigate(`/locacoes/${l.id}`)} />
            </>
          )}
        />
      )}
    </>
  );
}
