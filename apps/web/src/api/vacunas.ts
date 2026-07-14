import { apiClient } from "./client";
import type {
  Vacuna,
  VacunasPaginadas,
  VerificarVacunaInput,
  RechazarVacunaInput,
  HistorialFilter,
  VacunasFilter,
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
