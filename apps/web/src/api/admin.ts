import { apiClient } from "./client"
import type { CrearPersonalInput, PersonalItem, PersonalListResponse } from "@sncv/shared"

export interface FetchPersonalParams {
  activo?: boolean
  centroId?: number
  q?: string
}

const MIN_QUERY_LENGTH = 2

export async function fetchPersonal(params: FetchPersonalParams = {}): Promise<PersonalItem[]> {
  const search = new URLSearchParams()
  if (params.activo !== undefined) search.set("activo", String(params.activo))
  if (params.centroId !== undefined) search.set("centroId", String(params.centroId))
  const trimmed = params.q?.trim() ?? ""
  if (trimmed.length >= MIN_QUERY_LENGTH) {
    search.set("q", trimmed)
  }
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

export async function activarPersonal(id: string): Promise<PersonalItem> {
  const { data } = await apiClient.patch<{ personal: PersonalItem }>(`/admin/personal/${id}/activar`)
  return data.personal
}