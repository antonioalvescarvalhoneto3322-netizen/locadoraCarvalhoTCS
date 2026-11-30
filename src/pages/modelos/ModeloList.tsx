import { useNavigate } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { CarImage } from "../../components/CarImage";
import { Loading } from "../../components/Loading";
import { Modal } from "../../components/Modal";
import { PageHeader } from "../../components/PageHeader";
import { Table, type TableColumn } from "../../components/Table";
import { useCrudList } from "../../hooks/useCrudList";
import type { Modelo } from "../../models/Modelo";
import { categoriaService } from "../../service/categoriaService";
import { dependenciaService } from "../../service/dependenciaService";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";
import { formatarMoeda } from "../../utils/formatadores";

interface ModeloLinha extends Modelo {
  marcaNome: string;
  categoriaNome: string;
}

const colunas: TableColumn<ModeloLinha>[] = [
  {
    header: "Foto",
    render: (m) => (
      <div style={{ width: 96 }}>
        <CarImage src={m.imagemUrl} alt={m.nome} ratio="4x3" className="rounded" />
      </div>
    ),
  },
  {
    header: "Modelo",
    render: (m) => (
      <>
        <div className="fw-semibold">{m.nome}</div>
        <div className="small text-secondary">
          {m.marcaNome} · {m.ano}
        </div>
      </>
    ),
  },
  { header: "Classe", render: (m) => m.categoriaNome, className: "d-none d-md-table-cell" },
  { header: "Motor", render: (m) => m.motor, className: "d-none d-lg-table-cell text-secondary" },
  { header: "Potência", render: (m) => <span className="text-warning fw-bold">{m.potenciaCv} cv</span>, className: "text-nowrap" },
  { header: "Valor de mercado", render: (m) => formatarMoeda(m.valorMercado), className: "d-none d-lg-table-cell text-nowrap" },
];

export function ModeloList() {
  const navigate = useNavigate();
  const lista = useCrudList<ModeloLinha>({
    carregar: async () => {
      const [modelos, marcas, categorias] = await Promise.all([
        modeloService.listar(),
        marcaService.listar(),
        categoriaService.listar(),
      ]);
      return modelos
        .map((m) => ({
          ...m,
          marcaNome: marcas.find((x) => x.id === m.marcaId)?.nome ?? "—",
          categoriaNome: categorias.find((x) => x.id === m.categoriaId)?.nome ?? "—",
        }))
        .sort((a, b) => a.categoriaNome.localeCompare(b.categoriaNome) || a.marcaNome.localeCompare(b.marcaNome));
    },
    excluir: modeloService.excluir,
    verificarDependencias: dependenciaService.verificarModelo,
    descrever: (m) => `Modelo "${m.nome}"`,
  });

  return (
    <>
      <PageHeader
        title="Modelos"
        icon="collection"
        subtitle="Cada modelo pertence a uma marca e a uma classe."
        actions={<Button label="Novo modelo" variant="warning" icon="plus-lg" onClick={() => navigate("/modelos/novo")} />}
      />
      {lista.aviso && <Alert {...lista.aviso} onClose={() => lista.setAviso(null)} />}
      {lista.carregando ? (
        <Loading />
      ) : (
        <Table
          columns={colunas}
          data={lista.itens}
          getKey={(m) => m.id ?? m.nome}
          onEdit={(m) => navigate(`/modelos/${m.id}`)}
          onDelete={lista.pedirExclusao}
        />
      )}
      <Modal
        show={Boolean(lista.paraExcluir)}
        title="Excluir modelo"
        confirmLabel="Excluir"
        onClose={lista.cancelarExclusao}
        onConfirm={lista.confirmarExclusao}
        loading={lista.excluindo}
      >
        Deseja realmente excluir o modelo <strong>{lista.paraExcluir?.nome}</strong>?
      </Modal>
    </>
  );
}
