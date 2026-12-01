import axios from "axios";

/** O Axios já configurado com o endereço da API (o JSON Server do npm run server).
 * Assim os services só escrevem api.get("/marcas"), sem repetir o endereço todo. */
export const api = axios.create({
  baseURL: "http://localhost:3001",
  headers: { "Content-Type": "application/json" },
});

/** Transforma qualquer erro numa frase que a pessoa entenda.
 * O caso mais comum é esquecer de ligar a API, então avisamos isso com todas as letras. */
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
