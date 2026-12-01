const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const numero = new Intl.NumberFormat("pt-BR");

export function formatarMoeda(valor: number): string {
  return moeda.format(valor || 0);
}

export function formatarKm(km: number): string {
  return `${numero.format(km || 0)} km`;
}

export function formatarNumero(valor: number): string {
  return numero.format(valor || 0);
}

/** Deixa a data no jeito brasileiro: "2026-11-29" vira "29/11/2026"
 * e "2026-11-29T10:00" vira "29/11/2026 10:00". */
export function formatarData(iso?: string): string {
  if (!iso) return "—";
  const [data, hora] = iso.split("T");
  const [ano, mes, dia] = data.split("-");
  if (!ano || !mes || !dia) return iso;
  return hora ? `${dia}/${mes}/${ano} ${hora.slice(0, 5)}` : `${dia}/${mes}/${ano}`;
}

/** A data e hora de agora, no horário do Brasil, no formato que o campo de data e hora entende.
 * Cuidado: o toISOString() sozinho usa o horário UTC, e depois das 21h a data
 * sairia como se já fosse o dia seguinte. Por isso o ajuste do fuso. */
export function agoraLocal(): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

/** Soma alguns dias a uma data (usamos pra sugerir a devolução 3 dias depois da retirada). */
export function somarDias(dataLocal: string, dias: number): string {
  const d = new Date(dataLocal);
  d.setDate(d.getDate() + dias);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

export function hojeISO(): string {
  return agoraLocal().slice(0, 10);
}
