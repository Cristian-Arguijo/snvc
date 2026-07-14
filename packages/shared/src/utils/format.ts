const DATE_FORMATTER = new Intl.DateTimeFormat("es-HN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const DATETIME_FORMATTER = new Intl.DateTimeFormat("es-HN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const TECHNICAL_FORMATTER = new Intl.DateTimeFormat("es-HN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

export function formatFecha(iso: string | Date | null | undefined): string {
  if (!iso) return "—";
  const d = typeof iso === "string" ? new Date(iso) : iso;
  if (Number.isNaN(d.getTime())) return "—";
  return DATE_FORMATTER.format(d);
}

export function formatFechaHora(iso: string | Date | null | undefined): string {
  if (!iso) return "—";
  const d = typeof iso === "string" ? new Date(iso) : iso;
  if (Number.isNaN(d.getTime())) return "—";
  return DATETIME_FORMATTER.format(d);
}

export function formatFechaTecnica(iso: string | Date | null | undefined): string {
  if (!iso) return "—";
  const d = typeof iso === "string" ? new Date(iso) : iso;
  if (Number.isNaN(d.getTime())) return "—";
  return TECHNICAL_FORMATTER.format(d);
}

export function formatTelefono(tel: string | null | undefined): string {
  if (!tel) return "—";
  return tel;
}

export function formatNumeroVacuna(id: string): string {
  return id.toUpperCase();
}

export function nombreCompleto(nombres: string, apellidos: string): string {
  return `${nombres} ${apellidos}`.trim()
}

export function diferenciaDias(desde: string, hasta: string): number {
  const d1 = new Date(desde).getTime();
  const d2 = new Date(hasta).getTime();
  return Math.floor((d2 - d1) / 86_400_000);
}

export function calcularEdad(fechaNacimiento: string, ahora: Date = new Date()): string {
  const nacimiento = new Date(fechaNacimiento);
  if (Number.isNaN(nacimiento.getTime())) return "—";
  let años = ahora.getFullYear() - nacimiento.getFullYear();
  const cumpleEsteAno = new Date(ahora.getFullYear(), nacimiento.getMonth(), nacimiento.getDate());
  if (ahora < cumpleEsteAno) años -= 1;
  if (años >= 1) return `${años} ${años === 1 ? "año" : "años"}`;
  const meses = (ahora.getFullYear() - nacimiento.getFullYear()) * 12 + (ahora.getMonth() - nacimiento.getMonth());
  if (ahora < cumpleEsteAno) {
    return `${meses - 1 >= 0 ? meses - 1 : 0} ${meses - 1 === 1 ? "mes" : "meses"}`;
  }
  return `${meses} ${meses === 1 ? "mes" : "meses"}`;
}

export const ESTADO_ESQUEMA = {
  AL_DIA: "al_dia",
  PENDIENTE: "pendiente",
  ATRASADO: "atrasado",
} as const;

export type EstadoEsquema = (typeof ESTADO_ESQUEMA)[keyof typeof ESTADO_ESQUEMA];

export const ESTADO_ESQUEMA_LABELS: Record<EstadoEsquema, string> = {
  al_dia: "Al día",
  pendiente: "Pendiente",
  atrasado: "Atrasado",
};

export function formatIdentidad(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 13)
  const part1 = digits.slice(0, 4)
  const part2 = digits.slice(4, 8)
  const part3 = digits.slice(8, 13)

  if (digits.length > 8) return `${part1}-${part2}-${part3}`
  if (digits.length > 4) return `${part1}-${part2}`
  return part1
}
