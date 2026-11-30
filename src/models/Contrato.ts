export interface Contrato {
  id?: string;
  numero: string;
  dataEmissao: string;
  termos: string;
  locacaoId: string;
}

export const contratoInicial: Contrato = {
  numero: "",
  dataEmissao: "",
  termos: "",
  locacaoId: "",
};

export const termosPadraoContrato =
  "1. O locatário declara ter recebido o veículo nas condições descritas na vistoria de retirada.\n" +
  "2. O veículo deve ser devolvido na data prevista, com o mesmo nível de combustível.\n" +
  "3. Diárias excedentes serão cobradas pelo valor da categoria do veículo.\n" +
  "4. Multas de trânsito ocorridas durante a locação são de responsabilidade do locatário.\n" +
  "5. Danos não registrados na vistoria de retirada serão cobrados na devolução.";
