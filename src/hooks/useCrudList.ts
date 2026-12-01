import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { AlertType } from "../components/Alert";
import { mensagemErro } from "../service/api";

/** O recado que o formulário manda pra listagem quando salva (ex.: "Marca salva com sucesso"). */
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
  /** Confere a RN06 antes de excluir: se o registro tiver "filhos", dá erro e não exclui. */
  verificarDependencias?: (id: string) => Promise<void>;
  /** Como chamar o registro nas mensagens (ex.: Marca "BMW"). */
  descrever: (item: T) => string;
}

/**
 * Todas as telas de listagem fazem as mesmas coisas: carregam a lista,
 * mostram mensagens e excluem pedindo confirmação. Em vez de repetir isso
 * em cada tela, juntamos tudo aqui e cada tela só diz QUAL service usar.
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
    // Depois de mostrar a mensagem de sucesso, apagamos ela do histórico.
    // Senão, ao apertar F5, o "salvo com sucesso" apareceria de novo.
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
