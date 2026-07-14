import type { Rol } from "../constants/roles";

export interface User {
  id: string                    // uuid
  numeroIdentidad: string       // numero_identidad en BD
  nombres: string               // nombres en BD
  apellidos: string             // apellidos en BD
  sexo?: "M" | "F" | "O"
  fechaNacimiento?: string      // fecha_nacimiento en BD
  telefono?: string
  direccion?: string
  municipioId?: number | null   // municipio_id en BD
  rol: Rol
  idiomaId?: number | null      // idioma_id en BD
  activo?: boolean
  centros: CentroVinculado[]    // no existe en BD como tabla — es info derivada
  codigoEmpleado?: string       // solo para personal_salud
  // Compatibilidad con el frontend anterior
  nombre?: string
  apellido?: string
  email?: string
  run?: string
  createdAt?: string
}

export interface CentroVinculado {
  centroSaludId?: number | string | null;
  tenantId?: string;
  municipioId?: number | null;
  nombre: string;
  codigo?: string;
  activo?: boolean;
}

export interface AuthSession {
  user: User;
  token: string;
  expiresAt: string;
}
