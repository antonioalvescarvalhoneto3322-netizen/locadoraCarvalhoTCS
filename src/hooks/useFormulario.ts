import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { mensagemErro } from "../service/api";
import type { EstadoNavegacao } from "./useCrudList";

interface UseFormularioOptions<T> {
  inicial: T;
  /** Busca o registro quando a rota tem :id (modo edição). */
  buscar: (id: string) => Promise<T>;
  /** Para onde voltar depois de salvar/cancelar. */
  voltarPara: string;
}

export type Erros<T> = Partial<Record<keyof T, string>>;

/**
 * Lógica comum dos formulários de cadastro: modo novo/edição,
 * estado tipado dos campos, erros de validação e mensagens.
 */
export function useFormulario<T extends { id?: string }>({ inicial, buscar, voltarPara }: UseFormularioOptions<T>) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [dados, setDados] = useState<T>(inicial);
  const [erros, setErros] = useState<Erros<T>>({});
  const [erroGeral, setErroGeral] = useState("");
  const [carregando, setCarregando] = useState(Boolean(id));
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!id) return;
    buscar(id)
      .then(setDados)
      .catch((erro: unknown) => setErroGeral(mensagemErro(erro)))
      .finally(() => setCarregando(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  /** Altera um campo, já com o tipo correto (string, number...). */
  function alterar<K extends keyof T>(campo: K, valor: T[K]) {
    setDados((atual) => ({ ...atual, [campo]: valor }));
    setErros((atual) => ({ ...atual, [campo]: undefined }));
  }

  /** Executa o salvamento e volta para a listagem com mensagem de sucesso. */
  async function salvar(acao: (dados: T) => Promise<unknown>, mensagemSucesso: string) {
    setErroGeral("");
    setSalvando(true);
    try {
      await acao(dados);
      const estado: EstadoNavegacao = { sucesso: mensagemSucesso };
      navigate(voltarPara, { state: estado });
    } catch (erro) {
      setErroGeral(mensagemErro(erro));
    } finally {
      setSalvando(false);
    }
  }

  return {
    id,
    edicao: Boolean(id),
    dados,
    setDados,
    alterar,
    erros,
    setErros,
    erroGeral,
    setErroGeral,
    carregando,
    salvando,
    salvar,
    cancelar: () => navigate(voltarPara),
  };
}

/** true se não houver nenhum erro preenchido. */
export function semErros<T>(erros: Erros<T>): boolean {
  return Object.values(erros).every((mensagem) => !mensagem);
}
