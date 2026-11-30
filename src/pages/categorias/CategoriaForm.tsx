import { FormLayout } from "../../components/FormLayout";
import { Input } from "../../components/Input";
import { PageHeader } from "../../components/PageHeader";
import { Select } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import { semErros, useFormulario, type Erros } from "../../hooks/useFormulario";
import { categoriaInicial, type Categoria } from "../../models/Categoria";
import { categoriaService } from "../../service/categoriaService";

const opcoesIcone = [
  { value: "car-front", label: "Carro" },
  { value: "briefcase", label: "Maleta (executivo)" },
  { value: "speedometer2", label: "Velocímetro (esportivo)" },
  { value: "truck-front", label: "Caminhonete" },
  { value: "gem", label: "Diamante (luxo)" },
  { value: "lightning-charge", label: "Raio (esportivo)" },
  { value: "people", label: "Família" },
];

export function CategoriaForm() {
  const form = useFormulario<Categoria>({
    inicial: categoriaInicial,
    buscar: categoriaService.buscarPorId,
    voltarPara: "/categorias",
  });
  const { dados } = form;

  const enviar = () => {
    const erros: Erros<Categoria> = {};
    if (!dados.nome.trim()) erros.nome = "Informe o nome da classe.";
    if (!(dados.valorLocacao > 0)) erros.valorLocacao = "A diária deve ser maior que zero.";
    form.setErros(erros);
    if (!semErros(erros)) return;
    void form.salvar(
      (c) => (form.id ? categoriaService.atualizar(form.id, c) : categoriaService.criar(c)),
      `Classe "${dados.nome}" salva com sucesso.`,
    );
  };

  return (
    <>
      <PageHeader title={form.edicao ? "Editar classe" : "Nova classe"} icon="layers" />
      <FormLayout
        title="Dados da classe"
        icon="pencil-square"
        onSubmit={enviar}
        onCancel={form.cancelar}
        salvando={form.salvando}
        carregando={form.carregando}
        erroGeral={form.erroGeral}
      >
        <div className="row">
          <div className="col-md-6">
            <Input label="Nome" name="nome" value={dados.nome} onChange={(v) => form.alterar("nome", v)} placeholder="Ex.: Executivo" error={form.erros.nome} required />
          </div>
          <div className="col-md-3">
            <Input
              label="Valor da diária (R$)"
              name="valorLocacao"
              type="number"
              min={0}
              step="0.01"
              value={dados.valorLocacao}
              onChange={(v) => form.alterar("valorLocacao", Number(v))}
              error={form.erros.valorLocacao}
              required
            />
          </div>
          <div className="col-md-3">
            <Select label="Ícone" name="icone" value={dados.icone} options={opcoesIcone} onChange={(v) => form.alterar("icone", v)} />
          </div>
        </div>
        <TextArea label="Descrição" name="descricao" value={dados.descricao} onChange={(v) => form.alterar("descricao", v)} rows={3} placeholder="Que tipo de carro pertence a esta classe?" />
      </FormLayout>
    </>
  );
}
