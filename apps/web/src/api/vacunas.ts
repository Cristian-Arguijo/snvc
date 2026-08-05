import { apiClient } from "./client";
import type {
  Vacuna,
  VacunasPaginadas,
  VerificarVacunaInput,
  RechazarVacunaInput,
  HistorialFilter,
  VacunasFilter,
  VerificarEmpleadoInput,
  EmpleadoVerificado,
  InfanteBusqueda,
  VacunaPendienteInfante,
  RegistrarVacunaAplicadaInput,
} from "@sncv/shared";

function toQueryParams<T extends Record<string, unknown>>(obj: T): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(obj)) {
    if (value === undefined || value === null || value === "") continue;
    params.set(key, String(value));
  }
  return params.toString();
}

export async function fetchVacunas(filter: Partial<VacunasFilter>): Promise<VacunasPaginadas> {
  const qs = toQueryParams(filter);
  const { data } = await apiClient.get<VacunasPaginadas>(`/vacunas${qs ? `?${qs}` : ""}`);
  return data;
}

export async function fetchVacuna(id: string): Promise<Vacuna> {
  const { data } = await apiClient.get<Vacuna>(`/vacunas/${id}`);
  return data;
}

export async function fetchHistorial(filter: Partial<HistorialFilter>): Promise<VacunasPaginadas> {
  const qs = toQueryParams(filter);
  const { data } = await apiClient.get<VacunasPaginadas>(`/vacunas/historial${qs ? `?${qs}` : ""}`);
  return data;
}

export async function verificarVacunaRequest(id: string, input: VerificarVacunaInput): Promise<Vacuna> {
  const { data } = await apiClient.post<Vacuna>(`/vacunas/${id}/verificar`, input);
  return data;
}

export async function rechazarVacunaRequest(id: string, input: RechazarVacunaInput): Promise<Vacuna> {
  const { data } = await apiClient.post<Vacuna>(`/vacunas/${id}/rechazar`, input);
  return data;
}

export async function verificarEmpleadoRequest(input: VerificarEmpleadoInput): Promise<EmpleadoVerificado> {
  const { data } = await apiClient.post<EmpleadoVerificado>("/vacunas/verificar-empleado", input);
  return data;
}

export async function buscarInfanteRequest(q: string): Promise<InfanteBusqueda[]> {
  const { data } = await apiClient.get<{ items: InfanteBusqueda[] }>(
    `/vacunas/buscar-infante?q=${encodeURIComponent(q)}`,
  );
  return data.items;
}

export async function fetchInfantePendientes(infanteId: string): Promise<VacunaPendienteInfante[]> {
  const { data } = await apiClient.get<{ items: VacunaPendienteInfante[] }>(
    `/vacunas/infante/${infanteId}/pendientes`,
  );
  return data.items;
}

export async function registrarVacunaAplicadaRequest(input: RegistrarVacunaAplicadaInput): Promise<Vacuna> {
  const { data } = await apiClient.post<Vacuna>("/vacunas/registrar", input);
  return data;
}
