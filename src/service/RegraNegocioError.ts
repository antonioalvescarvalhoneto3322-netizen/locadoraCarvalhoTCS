/** O nosso tipo de erro pras regras de negócio (RN01 a RN06).
 * Quando uma regra é quebrada, o service lança esse erro com uma mensagem
 * já pronta pro usuário, e a tela só precisa mostrar. */
export class RegraNegocioError extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = "RegraNegocioError";
  }
}
