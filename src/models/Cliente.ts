export interface Cliente {
  id?: string;
  nome: string;
  cpf: string;
  cnh: string;
  validadeCnh: string;
  telefone: string;
  email: string;
  endereco: string;
}

export const clienteInicial: Cliente = {
  nome: "",
  cpf: "",
  cnh: "",
  validadeCnh: "",
  telefone: "",
  email: "",
  endereco: "",
};

/** Tira pontos, traços e espaços e deixa só os números.
 * Assim "123.456.789-09" e "12345678909" são reconhecidos como o mesmo CPF. */
export function somenteDigitos(valor: string): string {
  return valor.replace(/\D/g, "");
}

/** RN03: diz se a CNH já venceu na data informada (por padrão, hoje).
 * A CNH ainda vale no próprio dia do vencimento, até 23:59. */
export function cnhVencida(cliente: Cliente, referencia: Date = new Date()): boolean {
  if (!cliente.validadeCnh) return true;
  const validade = new Date(`${cliente.validadeCnh}T23:59:59`);
  return validade.getTime() < referencia.getTime();
}
