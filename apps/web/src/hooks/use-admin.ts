import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { CrearPersonalInput, PersonalItem } from "@sncv/shared"
import { activarPersonal, crearPersonal, desactivarPersonal, fetchPersonal } from "@/api/admin"

const MIN_QUERY_LENGTH = 2

export const personalKeys = {
  all: ["admin", "personal"] as const,
  list: (params: { activo?: boolean; centroId?: number; q?: string }) =>
    [...personalKeys.all, "list", params.activo ?? "all", params.centroId ?? "all", params.q ?? "all"] as const,
}

export function usePersonal(params: { activo?: boolean; centroId?: number; q?: string } = {}) {
  
  const backendParams = { ...params }
  if (backendParams.q !== undefined && backendParams.q.trim().length < MIN_QUERY_LENGTH) {
    delete backendParams.q
  }
  return useQuery({
    queryKey: personalKeys.list(params),
    queryFn: () => fetchPersonal(params),
    enabled: true,
  })
}

export function useCrearPersonal() {
  const qc = useQueryClient()
  return useMutation<PersonalItem, unknown, CrearPersonalInput>({
    mutationFn: (input) => crearPersonal(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: personalKeys.all })
    },
  })
}

export function useDesactivarPersonal() {
  const qc = useQueryClient()
  return useMutation<PersonalItem, unknown, string>({
    mutationFn: (id) => desactivarPersonal(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: personalKeys.all })
    },
  })
}

export function useActivarPersonal() {
  const qc = useQueryClient()
  return useMutation<PersonalItem, unknown, string>({
    mutationFn: (id) => activarPersonal(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: personalKeys.all })
    },
  })
}
