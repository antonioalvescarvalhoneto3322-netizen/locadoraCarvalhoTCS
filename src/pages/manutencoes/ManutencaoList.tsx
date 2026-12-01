import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Loading } from "../../components/Loading";
import { Modal } from "../../components/Modal";
import { PageHeader } from "../../components/PageHeader";
import { Select, type SelectOption } from "../../components/Select";
import { StatusBadge } from "../../components/StatusBadge";
import { Table, type TableColumn } from "../../components/Table";
import { useCrudList } from "../../hooks/useCrudList";
import type { Manutencao } from "../../models/Manutencao";
import { frotaService } from "../../service/frotaService";
import { manutencaoService } from "../../service/manutencaoService";
import { formatarData, formatarMoeda } from "../../utils/formatadores";

export function ManutencaoList() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const veiculoId = params.get("veiculo") ?? "";
  const [veiculos, setVeiculos] = useState<SelectOption[]>([]);

  const lista = useCrudList<Manutencao>({
    carregar: async () => (await manutencaoService.listar()).sort((a, b) => b.data.localeCompare(a.data)),
    excluir: manutencaoService.excluir,
    descrever: (m) => `Manutenção "${m.descricao}"`,
  });

  useEffect(() => {
    frotaService
      .listarVeiculosCompletos()
      .then((lista) =>
        setVeiculos(
          lista
            .map((v) => ({ value: v.veiculo.id ?? "", label: `${v.veiculo.placa} — ${v.marca?.nome ?? ""} ${v.modelo?.nome ?? ""}` }))
            .sort((a, b) => a.label.localeCompare(b.label)),
        ),
      )
      .catch(() => setVeiculos([]));
  }, []);

  const nomeVeiculo = (id: string) => veiculos.find((v) => v.value === id)?.label ?? id;

  const colunas: TableColumn<Manutencao>[] = [
    { header: "Data", render: (m) => formatarData(m.data), className: "text-nowrap" },
    { header: "Veículo", render: (m) => nomeVeiculo(m.veiculoId), className: veiculoId ? "d-none" : "" },
    { header: "Descrição", render: (m) => m.descricao },
    { header: "Valor", render: (m) => formatarMoeda(m.valor), className: "text-nowrap" },
    { header: "Status", render: (m) => <StatusBadge status={m.status} /> },
  ];

  // RF05: se um veículo foi escolhido, mostramos só o histórico dele.
  const filtradas = lista.itens.filter((m) => !veiculoId || m.veiculoId === veiculoId);
  const total = filtradas.reduce((soma, m) => soma + m.valor, 0);

  return (
    <>
      <PageHeader
        title="Manutenções"
        icon="tools"
        subtitle="Veículos com manutenção em andamento ficam indisponíveis para locação."
        actions={
          <Button
            label="Nova manutenção"
            variant="warning"
            icon="plus-lg"
            onClick={() => navigate(`/manutencoes/nova${veiculoId ? `?veiculo=${veiculoId}` : ""}`)}
          />
        }
      />
      {lista.aviso && <Alert {...lista.aviso} onClose={() => lista.setAviso(null)} />}
      <div className="row align-items-end">
        <div className="col-md-6">
          <Select
            label="Histórico do veículo"
            name="veiculo"
            value={veiculoId}
            options={veiculos}
            placeholder="Todos os veículos"
            onChange={(v) => setParams(v ? { veiculo: v } : {})}
          />
        </div>
        <div className="col-md-6 mb-3 text-md-end text-secondary">
          {filtradas.length} registro(s) · total <span className="text-warning fw-bold">{formatarMoeda(total)}</span>
        </div>
      </div>
      {lista.carregando ? (
        <Loading />
      ) : (
        <Table
          columns={colunas}
          data={filtradas}
          getKey={(m) => m.id ?? ""}
          onEdit={(m) => navigate(`/manutencoes/${m.id}`)}
          onDelete={lista.pedirExclusao}
          emptyMessage="Nenhuma manutenção registrada."
        />
      )}
      <Modal
        show={Boolean(lista.paraExcluir)}
        title="Excluir manutenção"
        confirmLabel="Excluir"
        onClose={lista.cancelarExclusao}
        onConfirm={lista.confirmarExclusao}
        loading={lista.excluindo}
      >
        Deseja realmente excluir a manutenção <strong>{lista.paraExcluir?.descricao}</strong>?
      </Modal>
    </>
  );
}
