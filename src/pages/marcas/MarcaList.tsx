import { useNavigate } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Loading } from "../../components/Loading";
import { Modal } from "../../components/Modal";
import { PageHeader } from "../../components/PageHeader";
import { Table, type TableColumn } from "../../components/Table";
import { useCrudList } from "../../hooks/useCrudList";
import type { Marca } from "../../models/Marca";
import { dependenciaService } from "../../service/dependenciaService";
import { marcaService } from "../../service/marcaService";

const colunas: TableColumn<Marca>[] = [
  { header: "#", render: (m) => m.id, className: "text-secondary" },
  { header: "Marca", render: (m) => <span className="fw-semibold">{m.nome}</span> },
];

export function MarcaList() {
  const navigate = useNavigate();
  const lista = useCrudList<Marca>({
    carregar: async () => (await marcaService.listar()).sort((a, b) => a.nome.localeCompare(b.nome)),
    excluir: marcaService.excluir,
    verificarDependencias: dependenciaService.verificarMarca,
    descrever: (m) => `Marca "${m.nome}"`,
  });

  return (
    <>
      <PageHeader
        title="Marcas"
        icon="tags"
        subtitle="Fabricantes dos veículos da frota."
        actions={<Button label="Nova marca" variant="warning" icon="plus-lg" onClick={() => navigate("/marcas/nova")} />}
      />
      {lista.aviso && <Alert {...lista.aviso} onClose={() => lista.setAviso(null)} />}
      {lista.carregando ? (
        <Loading />
      ) : (
        <Table
          columns={colunas}
          data={lista.itens}
          getKey={(m) => m.id ?? m.nome}
          onEdit={(m) => navigate(`/marcas/${m.id}`)}
          onDelete={lista.pedirExclusao}
        />
      )}
      <Modal
        show={Boolean(lista.paraExcluir)}
        title="Excluir marca"
        confirmLabel="Excluir"
        onClose={lista.cancelarExclusao}
        onConfirm={lista.confirmarExclusao}
        loading={lista.excluindo}
      >
        Deseja realmente excluir a marca <strong>{lista.paraExcluir?.nome}</strong>?
      </Modal>
    </>
  );
}
