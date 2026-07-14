export const ESTADOS_VACUNA = {
  NO_APLICADA: "no_aplicada",
  PROXIMA: "proxima",
  PENDIENTE_VERIFICACION: "pendiente_verificacion",
  APLICADA: "aplicada",
  RECHAZADA: "rechazada",
  PENDIENTE: "pendiente_verificacion",
  VERIFICADA: "aplicada",
  EXPIRADA: "rechazada",
} as const;

export type EstadoVacuna = (typeof ESTADOS_VACUNA)[keyof typeof ESTADOS_VACUNA];

export const ESTADOS_VACUNA_LABELS: Record<EstadoVacuna, string> = {
  no_aplicada: "No aplicada",
  proxima: "Próxima",
  pendiente_verificacion: "Pendiente de verificación",
  aplicada: "Aplicada",
  rechazada: "Rechazada",
};
