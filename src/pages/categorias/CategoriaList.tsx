import { useNavigate } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Loading } from "../../components/Loading";
import { Modal } from "../../components/Modal";
import { PageHeader } from "../../components/PageHeader";
import { Table, type TableColumn } from "../../components/Table";
import { useCrudList } from "../../hooks/useCrudList";
import type { Categoria } from "../../models/Categoria";
import { categoriaService } from "../../service/categoriaService";
import { dependenciaService } from "../../service/dependenciaService";
import { formatarMoeda } from "../../utils/formatadores";

const colunas: TableColumn<Categoria>[] = [
  {
    header: "Classe",
    render: (c) => (
      <span className="fw-semibold">
        <i className={`bi bi-${c.icone} text-warning me-2`} aria-hidden="true" />
        {c.nome}
      </span>
    ),
  },
  { header: "Descrição", render: (c) => c.descricao, className: "d-none d-md-table-cell text-secondary" },
  { header: "Diária", render: (c) => <span className="text-warning fw-bold">{formatarMoeda(c.valorLocacao)}</span>, className: "text-nowrap" },
];

export function CategoriaList() {
  const navigate = useNavigate();
  const lista = useCrudList<Categoria>({
    carregar: categoriaService.listar,
    excluir: categoriaService.excluir,
    verificarDependencias: dependenciaService.verificarCategoria,
    descrever: (c) => `Classe "${c.nome}"`,
  });

  return (
    <>
      <PageHeader
        title="Classes (categorias)"
        icon="layers"
        subtitle="A classe define o valor da diária de todos os modelos dela."
        actions={<Button label="Nova classe" variant="warning" icon="plus-lg" onClick={() => navigate("/categorias/nova")} />}
      />
      {lista.aviso && <Alert {...lista.aviso} onClose={() => lista.setAviso(null)} />}
      {lista.carregando ? (
        <Loading />
      ) : (
        <Table
          columns={colunas}
          data={lista.itens}
          getKey={(c) => c.id ?? c.nome}
          onEdit={(c) => navigate(`/categorias/${c.id}`)}
          onDelete={lista.pedirExclusao}
        />
      )}
      <Modal
        show={Boolean(lista.paraExcluir)}
        title="Excluir classe"
        confirmLabel="Excluir"
        onClose={lista.cancelarExclusao}
        onConfirm={lista.confirmarExclusao}
        loading={lista.excluindo}
      >
        Deseja realmente excluir a classe <strong>{lista.paraExcluir?.nome}</strong>?
      </Modal>
    </>
  );
}
