import { apiClient } from "./client"
import type { CrearPersonalInput, PersonalItem, PersonalListResponse } from "@sncv/shared"

export async function fetchPersonal(params: { activo?: boolean; centroId?: number } = {}): Promise<PersonalItem[]> {
  const search = new URLSearchParams()
  if (params.activo !== undefined) search.set("activo", String(params.activo))
  if (params.centroId !== undefined) search.set("centroId", String(params.centroId))
  const qs = search.toString()
  const { data } = await apiClient.get<PersonalListResponse>(`/admin/personal${qs ? `?${qs}` : ""}`)
  return data.items
}

export async function crearPersonal(input: CrearPersonalInput): Promise<PersonalItem> {
  const { data } = await apiClient.post<{ personal: PersonalItem }>("/admin/personal", input)
  return data.personal
}

export async function desactivarPersonal(id: string): Promise<PersonalItem> {
  const { data } = await apiClient.patch<{ personal: PersonalItem }>(`/admin/personal/${id}/desactivar`)
  return data.personal
}
