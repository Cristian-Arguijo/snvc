export interface Infante {
  id: string;           // uuid — infantes.id
  numeroIdentidad?: string;  // infantes.numero_identidad
  nombres: string;      // infantes.nombres
  apellidos: string;    // infantes.apellidos
  sexo?: "M" | "F" | "O";   // infantes.sexo
  fechaNacimiento?: string;  // infantes.fecha_nacimiento
  municipioId?: number | null; // infantes.municipio_id
  activo?: boolean;     // infantes.activo
}

