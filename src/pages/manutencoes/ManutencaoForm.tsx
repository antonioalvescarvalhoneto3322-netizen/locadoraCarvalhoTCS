import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FormLayout } from "../../components/FormLayout";
import { Input } from "../../components/Input";
import { PageHeader } from "../../components/PageHeader";
import { Select, type SelectOption } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import { semErros, useFormulario, type Erros } from "../../hooks/useFormulario";
import { manutencaoInicial, statusManutencaoLabel, type Manutencao, type StatusManutencao } from "../../models/Manutencao";
import { frotaService } from "../../service/frotaService";
import { manutencaoService } from "../../service/manutencaoService";
import { hojeISO } from "../../utils/formatadores";

const opcoesStatus = (Object.keys(statusManutencaoLabel) as StatusManutencao[]).map((s) => ({
  value: s,
  label: statusManutencaoLabel[s],
}));

export function ManutencaoForm() {
  const [params] = useSearchParams();
  const veiculoDaUrl = params.get("veiculo") ?? "";
  const form = useFormulario<Manutencao>({
    inicial: { ...manutencaoInicial, data: hojeISO(), veiculoId: veiculoDaUrl },
    buscar: manutencaoService.buscarPorId,
    voltarPara: veiculoDaUrl ? `/manutencoes?veiculo=${veiculoDaUrl}` : "/manutencoes",
  });
  const { dados } = form;
  const [veiculos, setVeiculos] = useState<SelectOption[]>([]);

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
      .catch(() => form.setErroGeral("Não foi possível carregar os veículos."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const enviar = () => {
    const erros: Erros<Manutencao> = {};
    if (!dados.veiculoId) erros.veiculoId = "Selecione o veículo.";
    if (!dados.data) erros.data = "Informe a data.";
    if (!dados.descricao.trim()) erros.descricao = "Descreva o serviço.";
    if (dados.valor < 0) erros.valor = "O valor não pode ser negativo.";
    form.setErros(erros);
    if (!semErros(erros)) return;
    void form.salvar(
      (m) => (form.id ? manutencaoService.atualizar(form.id, m) : manutencaoService.criar(m)),
      "Manutenção salva com sucesso.",
    );
  };

  return (
    <>
      <PageHeader title={form.edicao ? "Editar manutenção" : "Nova manutenção"} icon="tools" />
      <FormLayout
        title="Dados da manutenção"
        icon="wrench-adjustable"
        onSubmit={enviar}
        onCancel={form.cancelar}
        salvando={form.salvando}
        carregando={form.carregando}
        erroGeral={form.erroGeral}
      >
        <div className="row">
          <div className="col-12">
            <Select label="Veículo" name="veiculoId" value={dados.veiculoId} options={veiculos} placeholder="Selecione o veículo..." onChange={(v) => form.alterar("veiculoId", v)} error={form.erros.veiculoId} required />
          </div>
          <div className="col-md-4">
            <Input label="Data" name="data" type="date" value={dados.data} onChange={(v) => form.alterar("data", v)} error={form.erros.data} required />
          </div>
          <div className="col-md-4">
            <Input label="Valor (R$)" name="valor" type="number" min={0} step="0.01" value={dados.valor} onChange={(v) => form.alterar("valor", Number(v))} error={form.erros.valor} />
          </div>
          <div className="col-md-4">
            <Select label="Status" name="status" value={dados.status} options={opcoesStatus} onChange={(v) => form.alterar("status", v as StatusManutencao)} />
          </div>
        </div>
        <TextArea label="Descrição do serviço" name="descricao" value={dados.descricao} onChange={(v) => form.alterar("descricao", v)} error={form.erros.descricao} />
      </FormLayout>
    </>
  );
}
