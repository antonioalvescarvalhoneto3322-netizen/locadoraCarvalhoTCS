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

/** "2026-11-29" ou "2026-11-29T10:00" -> "29/11/2026" (ou "29/11/2026 10:00"). */
export function formatarData(iso?: string): string {
  if (!iso) return "—";
  const [data, hora] = iso.split("T");
  const [ano, mes, dia] = data.split("-");
  if (!ano || !mes || !dia) return iso;
  return hora ? `${dia}/${mes}/${ano} ${hora.slice(0, 5)}` : `${dia}/${mes}/${ano}`;
}

/** Data/hora local atual no formato do input datetime-local (AAAA-MM-DDTHH:mm). */
export function agoraLocal(): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

/** Soma dias a uma data no formato datetime-local. */
export function somarDias(dataLocal: string, dias: number): string {
  const d = new Date(dataLocal);
  d.setDate(d.getDate() + dias);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

export function hojeISO(): string {
  return agoraLocal().slice(0, 10);
}
