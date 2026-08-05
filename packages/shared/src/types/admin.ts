export interface PersonalItem {
  id: string
  numeroIdentidad: string
  nombres: string
  apellidos: string
  telefono?: string
  codigoEmpleado: string
  centroId: number
  centroNombre: string
  municipioId?: number | null
  activo: boolean
  creadoEn?: string | null
}

export interface CrearPersonalInput {
  numeroIdentidad: string
  nombres: string
  apellidos: string
  telefono: string
  sexo: "M" | "F" | "O"
  fechaNacimiento: string
  codigoEmpleado: string
  centroSaludId: number
  password: string
}

export interface PersonalListResponse {
  items: PersonalItem[]
}
