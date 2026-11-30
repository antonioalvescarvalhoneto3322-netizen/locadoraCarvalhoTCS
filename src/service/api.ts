import axios from "axios";

/** Instância do Axios apontando para o JSON Server (npm run server). */
export const api = axios.create({
  baseURL: "http://localhost:3001",
  headers: { "Content-Type": "application/json" },
});

/** Converte qualquer erro (Axios, regra de negócio ou outro) em uma mensagem amigável. */
export function mensagemErro(erro: unknown): string {
  if (axios.isAxiosError(erro)) {
    if (!erro.response) {
      return "Não foi possível conectar à API. Verifique se o JSON Server está rodando (npm run server).";
    }
    return `Erro na API (${erro.response.status}).`;
  }
  if (erro instanceof Error) return erro.message;
  return "Ocorreu um erro inesperado.";
}
