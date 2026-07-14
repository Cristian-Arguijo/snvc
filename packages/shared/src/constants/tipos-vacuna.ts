/**
 * Nombres de vacunas del catálogo oficial (vacunas_catalogo).
 * Deben coincidir exactamente con la columna `nombre` de la tabla.
 *
 * id  | nombre
 * ----|------------------
 *  1  | BCG
 *  2  | Hepatitis B
 *  3  | Pentavalente
 *  4  | Rotavirus
 *  5  | Neumocócica
 *  6  | IPV
 *  7  | OPV
 *  8  | Influenza
 *  9  | MMR
 * 10  | Varicela
 * 11  | DPT Refuerzo
 * 12  | Fiebre Amarilla
 */
export const TIPOS_VACUNA = [
  "BCG",
  "Hepatitis B",
  "Pentavalente",
  "Hexavalente",
  "Rotavirus",
  "Neumococo",
  "Polio IPV",
  "Polio bOPV",
  "Polio",
  "SRP",
  "Influenza",
  "DPT",
  "DPT Refuerzo",
  "Varicela",
  "VPH",
  "Td",
  "MMR",
  "Fiebre Amarilla",
] as const

export type TipoVacuna = typeof TIPOS_VACUNA[number];
