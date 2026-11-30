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

/** Mantém apenas os dígitos (para comparar CPF/CNH sem pontuação). */
export function somenteDigitos(valor: string): string {
  return valor.replace(/\D/g, "");
}

/** RN03: a CNH é considerada vencida se a validade for anterior à data informada. */
export function cnhVencida(cliente: Cliente, referencia: Date = new Date()): boolean {
  if (!cliente.validadeCnh) return true;
  const validade = new Date(`${cliente.validadeCnh}T23:59:59`);
  return validade.getTime() < referencia.getTime();
}
