import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { mensagemErro } from "../service/api";
import type { EstadoNavegacao } from "./useCrudList";

interface UseFormularioOptions<T> {
  inicial: T;
  /** Como buscar o registro quando a URL tem um :id, ou seja, quando é edição. */
  buscar: (id: string) => Promise<T>;
  /** Pra qual tela voltar depois de salvar ou cancelar. */
  voltarPara: string;
}

export type Erros<T> = Partial<Record<keyof T, string>>;

/**
 * O que todo formulário de cadastro precisa, num lugar só:
 * descobrir se é cadastro novo ou edição, guardar o que a pessoa digita,
 * mostrar os erros de validação e voltar pra listagem depois de salvar.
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

  /** Muda um campo do formulário. O TypeScript confere se o valor tem o tipo certo:
   * alterar("ano", "abc") dá erro, porque ano é número. */
  function alterar<K extends keyof T>(campo: K, valor: T[K]) {
    setDados((atual) => ({ ...atual, [campo]: valor }));
    setErros((atual) => ({ ...atual, [campo]: undefined }));
  }

  /** Salva e, se der certo, volta pra listagem levando a mensagem de sucesso.
   * Se der errado, a mensagem de erro aparece no topo do formulário. */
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

/** Responde true quando o formulário está ok, sem nenhum erro. */
export function semErros<T>(erros: Erros<T>): boolean {
  return Object.values(erros).every((mensagem) => !mensagem);
}
