import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Loading } from "../../components/Loading";
import { Modal } from "../../components/Modal";
import { PageHeader } from "../../components/PageHeader";
import { Select } from "../../components/Select";
import { StatusBadge } from "../../components/StatusBadge";
import { Table, type TableColumn } from "../../components/Table";
import { useCrudList } from "../../hooks/useCrudList";
import { situacaoVeiculoLabel, type SituacaoVeiculo } from "../../models/Veiculo";
import { dependenciaService } from "../../service/dependenciaService";
import { frotaService, type VeiculoCompleto } from "../../service/frotaService";
import { veiculoService } from "../../service/veiculoService";
import { formatarKm } from "../../utils/formatadores";

/** Cada linha da tabela é o veículo completo (com modelo, marca e situação).
 * O id fica "por fora" porque o useCrudList precisa dele pra excluir. */
interface VeiculoLinha extends VeiculoCompleto {
  id: string;
}

const colunas: TableColumn<VeiculoLinha>[] = [
  { header: "Placa", render: (v) => <span className="font-monospace fw-bold">{v.veiculo.placa}</span> },
  {
    header: "Veículo",
    render: (v) => (
      <>
        <div className="fw-semibold">
          {v.marca?.nome} {v.modelo?.nome}
        </div>
        <div className="small text-secondary">
          {v.veiculo.anoFabricacao} · {v.veiculo.cor}
        </div>
      </>
    ),
  },
  { header: "Classe", render: (v) => v.categoria?.nome ?? "—", className: "d-none d-md-table-cell" },
  { header: "Chassi", render: (v) => <span className="font-monospace small">{v.veiculo.chassi}</span>, className: "d-none d-xl-table-cell" },
  { header: "Rodagem", render: (v) => formatarKm(v.veiculo.kmRodado), className: "text-nowrap d-none d-sm-table-cell" },
  { header: "Situação", render: (v) => <StatusBadge status={v.situacao} /> },
];

const opcoesSituacao = (Object.keys(situacaoVeiculoLabel) as SituacaoVeiculo[]).map((s) => ({
  value: s,
  label: situacaoVeiculoLabel[s],
}));

export function VeiculoList() {
  const navigate = useNavigate();
  const [situacao, setSituacao] = useState("");
  const lista = useCrudList<VeiculoLinha>({
    carregar: async () =>
      (await frotaService.listarVeiculosCompletos())
        .map((v) => ({ ...v, id: v.veiculo.id ?? "" }))
        .sort((a, b) => (a.modelo?.nome ?? "").localeCompare(b.modelo?.nome ?? "")),
    excluir: veiculoService.excluir,
    verificarDependencias: dependenciaService.verificarVeiculo,
    descrever: (v) => `Veículo ${v.veiculo.placa}`,
  });

  const filtrados = lista.itens.filter((v) => !situacao || v.situacao === situacao);

  return (
    <>
      <PageHeader
        title="Veículos"
        icon="car-front-fill"
        subtitle="Frota completa com a situação de cada veículo: disponível, locado ou em manutenção."
        actions={<Button label="Novo veículo" variant="warning" icon="plus-lg" onClick={() => navigate("/veiculos/novo")} />}
      />
      {lista.aviso && <Alert {...lista.aviso} onClose={() => lista.setAviso(null)} />}
      <div className="row">
        <div className="col-sm-6 col-lg-3">
          <Select label="Filtrar por situação" name="situacao" value={situacao} options={opcoesSituacao} placeholder="Todas" onChange={setSituacao} />
        </div>
        <div className="col d-flex align-items-center gap-2 flex-wrap mb-3">
          {opcoesSituacao.map((s) => (
            <span key={s.value} className="text-secondary small">
              <StatusBadge status={s.value} /> {lista.itens.filter((v) => v.situacao === s.value).length}
            </span>
          ))}
        </div>
      </div>
      {lista.carregando ? (
        <Loading />
      ) : (
        <Table
          columns={colunas}
          data={filtrados}
          getKey={(v) => v.id}
          onEdit={(v) => navigate(`/veiculos/${v.id}`)}
          onDelete={lista.pedirExclusao}
          extraActions={(v) => (
            <Button label="Detalhes e manutenções" icon="eye" size="sm" variant="outline-light" iconOnly onClick={() => navigate(`/frota/${v.id}`)} />
          )}
        />
      )}
      <Modal
        show={Boolean(lista.paraExcluir)}
        title="Excluir veículo"
        confirmLabel="Excluir"
        onClose={lista.cancelarExclusao}
        onConfirm={lista.confirmarExclusao}
        loading={lista.excluindo}
      >
        Deseja realmente excluir o veículo <strong>{lista.paraExcluir?.veiculo.placa}</strong>?
      </Modal>
    </>
  );
}
