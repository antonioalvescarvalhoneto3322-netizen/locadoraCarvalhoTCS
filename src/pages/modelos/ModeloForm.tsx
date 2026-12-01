import { useEffect, useState } from "react";
import { CarImage } from "../../components/CarImage";
import { FormLayout } from "../../components/FormLayout";
import { Input } from "../../components/Input";
import { PageHeader } from "../../components/PageHeader";
import { Select, type SelectOption } from "../../components/Select";
import { semErros, useFormulario, type Erros } from "../../hooks/useFormulario";
import { modeloInicial, type Modelo } from "../../models/Modelo";
import { categoriaService } from "../../service/categoriaService";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";
import { formatarMoeda } from "../../utils/formatadores";

export function ModeloForm() {
  const form = useFormulario<Modelo>({ inicial: modeloInicial, buscar: modeloService.buscarPorId, voltarPara: "/modelos" });
  const { dados } = form;
  const [marcas, setMarcas] = useState<SelectOption[]>([]);
  const [categorias, setCategorias] = useState<SelectOption[]>([]);

  // RF03: carregamos as marcas e as classes pra pessoa escolher nos selects,
  // em vez de ter que digitar o id.
  useEffect(() => {
    Promise.all([marcaService.listar(), categoriaService.listar()])
      .then(([listaMarcas, listaCategorias]) => {
        setMarcas(
          listaMarcas
            .sort((a, b) => a.nome.localeCompare(b.nome))
            .map((m) => ({ value: m.id ?? "", label: m.nome })),
        );
        setCategorias(
          listaCategorias.map((c) => ({ value: c.id ?? "", label: `${c.nome} — ${formatarMoeda(c.valorLocacao)}/dia` })),
        );
      })
      .catch(() => form.setErroGeral("Não foi possível carregar marcas e classes."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const enviar = () => {
    const erros: Erros<Modelo> = {};
    if (!dados.nome.trim()) erros.nome = "Informe o nome do modelo.";
    if (!dados.marcaId) erros.marcaId = "Selecione a marca.";
    if (!dados.categoriaId) erros.categoriaId = "Selecione a classe.";
    if (dados.ano < 1950 || dados.ano > new Date().getFullYear() + 1) erros.ano = "Ano inválido.";
    if (!(dados.potenciaCv > 0)) erros.potenciaCv = "Informe a potência.";
    form.setErros(erros);
    if (!semErros(erros)) return;
    void form.salvar(
      (m) => (form.id ? modeloService.atualizar(form.id, m) : modeloService.criar(m)),
      `Modelo "${dados.nome}" salvo com sucesso.`,
    );
  };

  return (
    <>
      <PageHeader title={form.edicao ? "Editar modelo" : "Novo modelo"} icon="collection" />
      <FormLayout
        title="Dados do modelo"
        icon="pencil-square"
        onSubmit={enviar}
        onCancel={form.cancelar}
        salvando={form.salvando}
        carregando={form.carregando}
        erroGeral={form.erroGeral}
      >
        <div className="row">
          <div className="col-md-8">
            <Input label="Nome" name="nome" value={dados.nome} onChange={(v) => form.alterar("nome", v)} placeholder="Ex.: Cayenne" error={form.erros.nome} required />
          </div>
          <div className="col-md-4">
            <Input label="Ano do modelo" name="ano" type="number" value={dados.ano} onChange={(v) => form.alterar("ano", Number(v))} error={form.erros.ano} required />
          </div>
          <div className="col-md-6">
            <Select label="Marca" name="marcaId" value={dados.marcaId} options={marcas} placeholder="Selecione a marca..." onChange={(v) => form.alterar("marcaId", v)} error={form.erros.marcaId} required />
          </div>
          <div className="col-md-6">
            <Select label="Classe" name="categoriaId" value={dados.categoriaId} options={categorias} placeholder="Selecione a classe..." onChange={(v) => form.alterar("categoriaId", v)} error={form.erros.categoriaId} required />
          </div>
          <div className="col-md-6">
            <Input label="Motor" name="motor" value={dados.motor} onChange={(v) => form.alterar("motor", v)} placeholder="Ex.: 2.8 Turbo Diesel" />
          </div>
          <div className="col-md-3">
            <Input label="Potência (cv)" name="potenciaCv" type="number" min={0} value={dados.potenciaCv} onChange={(v) => form.alterar("potenciaCv", Number(v))} error={form.erros.potenciaCv} required />
          </div>
          <div className="col-md-3">
            <Input label="Valor de mercado (R$)" name="valorMercado" type="number" min={0} value={dados.valorMercado} onChange={(v) => form.alterar("valorMercado", Number(v))} />
          </div>
          <div className="col-md-8">
            <Input
              label="Imagem (URL)"
              name="imagemUrl"
              value={dados.imagemUrl}
              onChange={(v) => form.alterar("imagemUrl", v)}
              placeholder="/carros/porsche-cayenne.webp ou https://..."
              help="Coloque a foto em public/carros/ ou cole o link de uma imagem."
            />
          </div>
          <div className="col-md-4">
            <CarImage src={dados.imagemUrl} alt={dados.nome || "Pré-visualização"} className="rounded border border-secondary-subtle" />
          </div>
        </div>
      </FormLayout>
    </>
  );
}
