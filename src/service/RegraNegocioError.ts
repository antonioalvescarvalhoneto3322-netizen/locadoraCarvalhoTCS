/** Erro lançado quando uma regra de negócio (RN01–RN06) é violada. */
export class RegraNegocioError extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = "RegraNegocioError";
  }
}
