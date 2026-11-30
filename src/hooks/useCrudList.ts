import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { AlertType } from "../components/Alert";
import { mensagemErro } from "../service/api";

/** Estado enviado pelo formulário ao voltar para a listagem (mensagem de sucesso). */
export interface EstadoNavegacao {
  sucesso?: string;
}

export interface Aviso {
  type: AlertType;
  message: string;
}

interface UseCrudListOptions<T> {
  carregar: () => Promise<T[]>;
  excluir: (id: string) => Promise<void>;
  /** RN06: lança erro se o registro tiver dependentes. */
  verificarDependencias?: (id: string) => Promise<void>;
  /** Texto usado nas mensagens (ex.: a marca "Ford"). */
  descrever: (item: T) => string;
}

/**
 * Lógica comum das telas de listagem: carregar dados, mensagens
 * e exclusão com confirmação (respeitando a RN06).
 */
export function useCrudList<T extends { id?: string }>(options: UseCrudListOptions<T>) {
  const location = useLocation();
  const navigate = useNavigate();
  const optionsRef = useRef(options);
  useEffect(() => {
    optionsRef.current = options;
  });

  const estado = location.state as EstadoNavegacao | null;
  const [itens, setItens] = useState<T[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [aviso, setAviso] = useState<Aviso | null>(
    estado?.sucesso ? { type: "success", message: estado.sucesso } : null,
  );
  const [paraExcluir, setParaExcluir] = useState<T | null>(null);
  const [excluindo, setExcluindo] = useState(false);

  const recarregar = useCallback(async () => {
    try {
      setItens(await optionsRef.current.carregar());
    } catch (erro) {
      setAviso({ type: "danger", message: mensagemErro(erro) });
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    void recarregar();
    // Limpa a mensagem do histórico para não reaparecer ao atualizar a página.
    if (estado?.sucesso) navigate(location.pathname, { replace: true, state: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recarregar]);

  const confirmarExclusao = async () => {
    if (!paraExcluir?.id) return;
    const { excluir, verificarDependencias, descrever } = optionsRef.current;
    setExcluindo(true);
    try {
      await verificarDependencias?.(paraExcluir.id);
      await excluir(paraExcluir.id);
      setAviso({ type: "success", message: `${descrever(paraExcluir)} excluído(a) com sucesso.` });
      await recarregar();
    } catch (erro) {
      setAviso({ type: "warning", message: mensagemErro(erro) });
    } finally {
      setExcluindo(false);
      setParaExcluir(null);
    }
  };

  return {
    itens,
    carregando,
    aviso,
    setAviso,
    recarregar,
    paraExcluir,
    pedirExclusao: setParaExcluir,
    cancelarExclusao: () => setParaExcluir(null),
    confirmarExclusao,
    excluindo,
  };
}
