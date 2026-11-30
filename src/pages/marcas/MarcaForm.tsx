import { FormLayout } from "../../components/FormLayout";
import { Input } from "../../components/Input";
import { PageHeader } from "../../components/PageHeader";
import { useFormulario } from "../../hooks/useFormulario";
import { marcaInicial, type Marca } from "../../models/Marca";
import { marcaService } from "../../service/marcaService";

export function MarcaForm() {
  const form = useFormulario<Marca>({ inicial: marcaInicial, buscar: marcaService.buscarPorId, voltarPara: "/marcas" });
  const { dados } = form;

  const enviar = () => {
    const nome = dados.nome.trim();
    if (!nome) {
      form.setErros({ nome: "Informe o nome da marca." });
      return;
    }
    void form.salvar(
      (m) => (form.id ? marcaService.atualizar(form.id, { ...m, nome }) : marcaService.criar({ ...m, nome })),
      `Marca "${nome}" salva com sucesso.`,
    );
  };

  return (
    <>
      <PageHeader title={form.edicao ? "Editar marca" : "Nova marca"} icon="tags" />
      <FormLayout
        title="Dados da marca"
        icon="pencil-square"
        onSubmit={enviar}
        onCancel={form.cancelar}
        salvando={form.salvando}
        carregando={form.carregando}
        erroGeral={form.erroGeral}
      >
        <Input
          label="Nome"
          name="nome"
          value={dados.nome}
          onChange={(v) => form.alterar("nome", v)}
          placeholder="Ex.: Porsche"
          error={form.erros.nome}
          required
        />
      </FormLayout>
    </>
  );
}
