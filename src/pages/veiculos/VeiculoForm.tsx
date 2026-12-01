import { useEffect, useState } from "react";
import { FormLayout } from "../../components/FormLayout";
import { Input } from "../../components/Input";
import { PageHeader } from "../../components/PageHeader";
import { Select, type SelectOption } from "../../components/Select";
import { semErros, useFormulario, type Erros } from "../../hooks/useFormulario";
import { normalizarPlaca, veiculoInicial, type Veiculo } from "../../models/Veiculo";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";
import { veiculoService } from "../../service/veiculoService";

const cores = ["Amarelo", "Azul", "Branco", "Cinza", "Marrom", "Prata", "Preto", "Verde", "Vermelho"].map((c) => ({
  value: c,
  label: c,
}));

export function VeiculoForm() {
  const form = useFormulario<Veiculo>({ inicial: veiculoInicial, buscar: veiculoService.buscarPorId, voltarPara: "/veiculos" });
  const { dados } = form;
  const [modelos, setModelos] = useState<SelectOption[]>([]);

  // RF04: carregamos os modelos pro select, já com a marca na frente (ex.: "BMW M2 Coupé").
  useEffect(() => {
    Promise.all([modeloService.listar(), marcaService.listar()])
      .then(([listaModelos, marcas]) =>
        setModelos(
          listaModelos
            .map((m) => ({
              value: m.id ?? "",
              label: `${marcas.find((x) => x.id === m.marcaId)?.nome ?? ""} ${m.nome} (${m.ano})`,
            }))
            .sort((a, b) => a.label.localeCompare(b.label)),
        ),
      )
      .catch(() => form.setErroGeral("Não foi possível carregar os modelos."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const enviar = async () => {
    const veiculo: Veiculo = { ...dados, placa: normalizarPlaca(dados.placa), chassi: dados.chassi.trim().toUpperCase() };
    const erros: Erros<Veiculo> = {};
    if (!veiculo.modeloId) erros.modeloId = "Selecione o modelo.";
    if (!/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(veiculo.placa)) erros.placa = "Placa inválida (ex.: ABC1D23 ou ABC1234).";
    if (veiculo.chassi.length !== 17) erros.chassi = "O chassi deve ter 17 caracteres.";
    if (!veiculo.cor) erros.cor = "Selecione a cor.";
    if (veiculo.kmRodado < 0) erros.kmRodado = "A quilometragem não pode ser negativa.";

    // RF04: só depois que os campos estão ok perguntamos à API se a placa
    // ou o chassi já são de outro carro.
    if (semErros(erros)) {
      try {
        Object.assign(erros, await veiculoService.validarUnicidade(veiculo));
      } catch {
        form.setErroGeral("Não foi possível validar placa e chassi. Verifique a API.");
        return;
      }
    }
    form.setErros(erros);
    if (!semErros(erros)) return;

    void form.salvar(
      () => (form.id ? veiculoService.atualizar(form.id, veiculo) : veiculoService.criar(veiculo)),
      `Veículo ${veiculo.placa} salvo com sucesso.`,
    );
  };

  return (
    <>
      <PageHeader title={form.edicao ? "Editar veículo" : "Novo veículo"} icon="car-front-fill" />
      <FormLayout
        title="Dados do veículo"
        icon="pencil-square"
        onSubmit={() => void enviar()}
        onCancel={form.cancelar}
        salvando={form.salvando}
        carregando={form.carregando}
        erroGeral={form.erroGeral}
      >
        <div className="row">
          <div className="col-12">
            <Select label="Modelo" name="modeloId" value={dados.modeloId} options={modelos} placeholder="Selecione o modelo..." onChange={(v) => form.alterar("modeloId", v)} error={form.erros.modeloId} required />
          </div>
          <div className="col-md-4">
            <Input label="Placa" name="placa" value={dados.placa} onChange={(v) => form.alterar("placa", v.toUpperCase())} placeholder="ABC1D23" error={form.erros.placa} required />
          </div>
          <div className="col-md-8">
            <Input label="Chassi" name="chassi" value={dados.chassi} onChange={(v) => form.alterar("chassi", v.toUpperCase())} placeholder="17 caracteres" error={form.erros.chassi} required />
          </div>
          <div className="col-md-4">
            <Input label="Ano de fabricação" name="anoFabricacao" type="number" value={dados.anoFabricacao} onChange={(v) => form.alterar("anoFabricacao", Number(v))} required />
          </div>
          <div className="col-md-4">
            <Select label="Cor" name="cor" value={dados.cor} options={cores} placeholder="Selecione..." onChange={(v) => form.alterar("cor", v)} error={form.erros.cor} required />
          </div>
          <div className="col-md-4">
            <Input label="Km rodado" name="kmRodado" type="number" min={0} value={dados.kmRodado} onChange={(v) => form.alterar("kmRodado", Number(v))} error={form.erros.kmRodado} icon="speedometer2" />
          </div>
        </div>
      </FormLayout>
    </>
  );
}
