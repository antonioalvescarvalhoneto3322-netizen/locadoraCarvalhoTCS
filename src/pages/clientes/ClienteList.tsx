import { useNavigate } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Loading } from "../../components/Loading";
import { Modal } from "../../components/Modal";
import { PageHeader } from "../../components/PageHeader";
import { Table, type TableColumn } from "../../components/Table";
import { useCrudList } from "../../hooks/useCrudList";
import { cnhVencida, type Cliente } from "../../models/Cliente";
import { clienteService } from "../../service/clienteService";
import { dependenciaService } from "../../service/dependenciaService";
import { formatarData } from "../../utils/formatadores";

const colunas: TableColumn<Cliente>[] = [
  {
    header: "Cliente",
    render: (c) => (
      <>
        <div className="fw-semibold">{c.nome}</div>
        <div className="small text-secondary">{c.email}</div>
      </>
    ),
  },
  { header: "CPF", render: (c) => <span className="font-monospace">{c.cpf}</span>, className: "text-nowrap d-none d-md-table-cell" },
  { header: "Telefone", render: (c) => c.telefone, className: "text-nowrap d-none d-lg-table-cell" },
  {
    header: "CNH",
    render: (c) => (
      <>
        <div className="font-monospace small">{c.cnh}</div>
        {cnhVencida(c) ? (
          <span className="badge text-bg-danger">Vencida em {formatarData(c.validadeCnh)}</span>
        ) : (
          <span className="badge text-bg-success">Válida até {formatarData(c.validadeCnh)}</span>
        )}
      </>
    ),
  },
];

export function ClienteList() {
  const navigate = useNavigate();
  const lista = useCrudList<Cliente>({
    carregar: async () => (await clienteService.listar()).sort((a, b) => a.nome.localeCompare(b.nome)),
    excluir: clienteService.excluir,
    verificarDependencias: dependenciaService.verificarCliente,
    descrever: (c) => `Cliente "${c.nome}"`,
  });

  return (
    <>
      <PageHeader
        title="Clientes"
        icon="people"
        subtitle="Clientes com CNH vencida não podem alugar veículos."
        actions={<Button label="Novo cliente" variant="warning" icon="person-plus" onClick={() => navigate("/clientes/novo")} />}
      />
      {lista.aviso && <Alert {...lista.aviso} onClose={() => lista.setAviso(null)} />}
      {lista.carregando ? (
        <Loading />
      ) : (
        <Table
          columns={colunas}
          data={lista.itens}
          getKey={(c) => c.id ?? c.cpf}
          onEdit={(c) => navigate(`/clientes/${c.id}`)}
          onDelete={lista.pedirExclusao}
          extraActions={(c) => (
            <Button label="Locações do cliente" icon="key" size="sm" variant="outline-light" iconOnly onClick={() => navigate(`/locacoes?cliente=${c.id}`)} />
          )}
        />
      )}
      <Modal
        show={Boolean(lista.paraExcluir)}
        title="Excluir cliente"
        confirmLabel="Excluir"
        onClose={lista.cancelarExclusao}
        onConfirm={lista.confirmarExclusao}
        loading={lista.excluindo}
      >
        Deseja realmente excluir o cliente <strong>{lista.paraExcluir?.nome}</strong>?
      </Modal>
    </>
  );
}
