import { FormLayout } from "../../components/FormLayout";
import { Input } from "../../components/Input";
import { PageHeader } from "../../components/PageHeader";
import { semErros, useFormulario, type Erros } from "../../hooks/useFormulario";
import { clienteInicial, somenteDigitos, type Cliente } from "../../models/Cliente";
import { clienteService } from "../../service/clienteService";

/** Vai colocando os pontos e o traço do CPF (000.000.000-00) enquanto a pessoa digita. */
function mascaraCpf(valor: string): string {
  return somenteDigitos(valor)
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

export function ClienteForm() {
  const form = useFormulario<Cliente>({ inicial: clienteInicial, buscar: clienteService.buscarPorId, voltarPara: "/clientes" });
  const { dados } = form;

  const enviar = async () => {
    const erros: Erros<Cliente> = {};
    if (dados.nome.trim().length < 3) erros.nome = "Informe o nome completo.";
    if (somenteDigitos(dados.cpf).length !== 11) erros.cpf = "O CPF deve ter 11 dígitos.";
    if (somenteDigitos(dados.cnh).length !== 11) erros.cnh = "A CNH deve ter 11 dígitos.";
    if (!dados.validadeCnh) erros.validadeCnh = "Informe a validade da CNH.";
    if (dados.email && !/^\S+@\S+\.\S+$/.test(dados.email)) erros.email = "E-mail inválido.";

    // RF06: só depois que os campos estão ok perguntamos à API se o CPF ou a CNH
    // já são de outro cliente (não faz sentido consultar com o CPF incompleto).
    if (semErros(erros)) {
      try {
        Object.assign(erros, await clienteService.validarUnicidade(dados));
      } catch {
        form.setErroGeral("Não foi possível validar CPF e CNH. Verifique a API.");
        return;
      }
    }
    form.setErros(erros);
    if (!semErros(erros)) return;

    void form.salvar(
      (c) => (form.id ? clienteService.atualizar(form.id, c) : clienteService.criar(c)),
      `Cliente "${dados.nome}" salvo com sucesso.`,
    );
  };

  return (
    <>
      <PageHeader title={form.edicao ? "Editar cliente" : "Novo cliente"} icon="person-vcard" />
      <FormLayout
        title="Dados do cliente"
        icon="pencil-square"
        onSubmit={() => void enviar()}
        onCancel={form.cancelar}
        salvando={form.salvando}
        carregando={form.carregando}
        erroGeral={form.erroGeral}
      >
        <h3 className="h6 text-secondary text-uppercase mb-3">Dados pessoais</h3>
        <div className="row">
          <div className="col-md-8">
            <Input label="Nome completo" name="nome" value={dados.nome} onChange={(v) => form.alterar("nome", v)} error={form.erros.nome} required />
          </div>
          <div className="col-md-4">
            <Input label="CPF" name="cpf" value={dados.cpf} onChange={(v) => form.alterar("cpf", mascaraCpf(v))} placeholder="000.000.000-00" error={form.erros.cpf} required />
          </div>
          <div className="col-md-6">
            <Input label="E-mail" name="email" type="email" value={dados.email} onChange={(v) => form.alterar("email", v)} error={form.erros.email} icon="envelope" />
          </div>
          <div className="col-md-6">
            <Input label="Telefone" name="telefone" type="tel" value={dados.telefone} onChange={(v) => form.alterar("telefone", v)} placeholder="(62) 99999-9999" icon="telephone" />
          </div>
          <div className="col-12">
            <Input label="Endereço" name="endereco" value={dados.endereco} onChange={(v) => form.alterar("endereco", v)} icon="geo-alt" />
          </div>
        </div>
        <h3 className="h6 text-secondary text-uppercase mb-3 mt-2">Habilitação</h3>
        <div className="row">
          <div className="col-md-6">
            <Input label="Nº da CNH" name="cnh" value={dados.cnh} onChange={(v) => form.alterar("cnh", somenteDigitos(v).slice(0, 11))} placeholder="11 dígitos" error={form.erros.cnh} required />
          </div>
          <div className="col-md-6">
            <Input label="Validade da CNH" name="validadeCnh" type="date" value={dados.validadeCnh} onChange={(v) => form.alterar("validadeCnh", v)} error={form.erros.validadeCnh} required />
          </div>
        </div>
      </FormLayout>
    </>
  );
}
