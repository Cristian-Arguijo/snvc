import type { EstadoEsquema } from "../utils/format";
import type { EstadoVacuna } from "../constants/estados-vacuna";
import type { TipoVacuna } from "../constants/tipos-vacuna";

/**
 * Modela la tabla `vacunas_catalogo` de la BD.
 * El frontend debería obtener esta lista desde GET /vacunas/catalogo
 * en lugar de usar el array hardcodeado TIPOS_VACUNA.
 */
export interface VacunaCatalogo {
  id: number;                     // vacunas_catalogo.id
  nombre: TipoVacuna;             // vacunas_catalogo.nombre — debe ser uno de TIPOS_VACUNA
  descripcion?: string | null;    // vacunas_catalogo.descripcion
  numeroDosisTotal: number;       // vacunas_catalogo.numero_dosis_total
  intervaloDias?: number | null;  // vacunas_catalogo.intervalo_dias
  edadMinimaDias: number;         // vacunas_catalogo.edad_minima_dias
  edadMaximaDias?: number | null; // vacunas_catalogo.edad_maxima_dias
  activo: boolean;                // vacunas_catalogo.activo
}

/** Datos del infante resueltos por JOIN — viene en cada Vacuna */
export interface InfanteResumen {
  id: string;                    // infantes.id (uuid)
  numeroIdentidad?: string;      // infantes.numero_identidad
  nombres: string;               // infantes.nombres
  apellidos: string;             // infantes.apellidos
  fechaNacimiento?: string;      // infantes.fecha_nacimiento
  sexo?: "M" | "F" | "O";
}

/** Datos de usuario resueltos por JOIN — para registradoPor / validadoPor */
export interface UsuarioResumen {
  id: string;                    // usuarios.id (uuid)
  nombres: string;
  apellidos: string;
  codigoEmpleado?: string;       // personal_salud.codigo_empleado
}

export interface CentroResumen {
  id: number;                    // centros_salud.id
  nombre: string;
  codigo: string;
}

export interface Vacuna {
  id: string;
  vacunaId: number;
  vacunaNombre: TipoVacuna;        // requerido, sin ?
  numeroDosis: number;
  estado: EstadoVacuna;
  fechaProgramada?: string | null;
  fechaAplicada?: string | null;
  fechaProximaDosis?: string | null;
  motivoRechazo?: string | null;
  observaciones?: string | null;
  municipioAplicacionId?: number | null;
  centroAplicacionId?: number | null;
  lote?: string | null;
  infante: InfanteResumen;         // objeto completo, no solo el id
  registradoPor?: UsuarioResumen | null;
  validadoPor?: UsuarioResumen | null;
  fechaValidacion?: string | null;
  centroAplicacion?: CentroResumen | null;
}

/** Personal de salud verificado para firmar un registro de vacunación */
export interface EmpleadoVerificado {
  id: string;
  nombres: string;
  apellidos: string;
  codigoEmpleado: string;
  centro: CentroResumen;
}

/** Resultado de búsqueda de infante para registrar una vacuna */
export interface InfanteBusqueda {
  id: string;
  numeroIdentidad?: string | null;
  nombres: string;
  apellidos: string;
  fechaNacimiento: string;
  edad: string;
}

/** Dosis pendiente (no aplicada o rechazada) del esquema de un infante */
export interface VacunaPendienteInfante {
  carnetId: string;
  vacunaId: number;
  vacunaNombre: TipoVacuna;
  numeroDosis: number;
  estado: EstadoVacuna;
  fechaProgramada?: string | null;
}

export interface VacunasPaginadas {
  items: Vacuna[];
  nextCursor: string | null;
  total: number;
}

export interface AgendaItem {
  id: string;
  vacunaId: number;
  vacunaNombre: TipoVacuna;
  fechaProgramada: string;
  edadRecomendada: string;
  numeroDosis: number;
  completada: boolean;
}

// ───── Mobile: tipos específicos ─────

/** Hijo vinculado al padre (para app móvil) */
export interface Hijo {
  id: string;                      // infantes.id
  numeroIdentidad?: string;
  nombres: string;
  apellidos: string;
  fechaNacimiento?: string;
  edad: string;                    // calculado con calcularEdad()
  centroNombre: string;
  estadoEsquema: EstadoEsquema;
}

/** Esquema de vacunación del hijo: pendientes + aplicadas + agenda */
export interface EsquemaHijo {
  hijo: Hijo;
  pendientes: Vacuna[];
  aplicadas: Vacuna[];
  agenda: AgendaItem[];
}

/** QR de delegación temporal generado por el padre */
export interface QrDelegacion {
  id: string;
  qrPayload: string;
  expiresAt: string;
  hijoId: string;
  generadoEn: string;
}

// ─── Infante-Centro (consentimiento) ─────────────────────────
export interface InfanteCentro {
  id: number;
  infanteId: string;
  centroSaludId: number;
  centroNombre?: string;
  estado: "pendiente" | "aceptada" | "rechazada" | "revocada";
  solicitadoPor?: string;
  solicitadoEn?: string;
  respondidoPor?: string;
  respondidoEn?: string;
  notaRespuesta?: string;
}


/** Registro offline (cola de sincronización) */
export interface PendingVaccine {
  localId: string;
  infanteId: string;
  payload: {
    vacunaId: number;
    numeroDosis: number;
    fechaAplicada: string;
    observaciones?: string;
  };
  createdAt: string;
  syncStatus: "pending" | "syncing" | "error";
  errorMessage?: string;
}