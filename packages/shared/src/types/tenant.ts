export interface CentroSalud {
  id: string | number;
  nombre: string;
  codigo: string;
  tipo?: string | null;
  direccion?: string | null;
  telefono?: string | null;
  municipioId?: number | null;
  activo: boolean;
  creadoEn?: string | null;
}

export type Tenant = CentroSalud;
