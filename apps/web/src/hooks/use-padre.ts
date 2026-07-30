import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Hijo, QrDelegacion } from "@sncv/shared";
import { apiClient } from "@/api/client";

export interface PadreHijo extends Hijo {
  estadoEsquema: "al_dia" | "pendiente" | "atrasado";
}

interface PadreHijosResponse {
  hijos: PadreHijo[];
}

interface EsquemaHijoCompletoResponse {
  pendientes: Array<{
    id: string;
    nombre: string;
    fecha_recomendada: string;
    estado: "pendiente_verificacion" | "proxima" | "rechazada";
  }>;
  aplicadas: Array<{
    id: string;
    nombre: string;
    fecha_aplicacion: string;
    tenant_nombre: string;
  }>;
  proximas: Array<{
    id: string;
    nombre: string;
    fecha_estimada: string;
  }>;
}

interface DelegacionResponse {
  id: string;
  expires_at: string;
  qr_payload: string;
}

async function fetchHijos(): Promise<PadreHijo[]> {
  const { data } = await apiClient.get<PadreHijosResponse>("/padres/me/hijos");
  return data.hijos;
}

async function fetchEsquemaHijo(hijoId: string): Promise<EsquemaHijoCompletoResponse> {
  const { data } = await apiClient.get<EsquemaHijoCompletoResponse>(
    `/tenants/me/pacientes/${hijoId}/esquema`,
  );
  return data;
}

async function generarDelegacion(hijoId: string): Promise<DelegacionResponse> {
  const { data } = await apiClient.post<DelegacionResponse>("/padres/me/delegacion", { hijo_id: hijoId });
  return data;
}

export function useHijos() {
  return useQuery({
    queryKey: ["padre", "hijos"],
    queryFn: fetchHijos,
  });
}

export function useEsquemaHijo(hijoId: string | undefined) {
  return useQuery({
    queryKey: ["padre", "esquema", hijoId],
    queryFn: () => fetchEsquemaHijo(hijoId!),
    enabled: Boolean(hijoId),
  });
}

export function useGenerarDelegacion() {
  const queryClient = useQueryClient();
  return useMutation<DelegacionResponse, unknown, string>({
    mutationFn: (hijoId: string) => generarDelegacion(hijoId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["padre", "delegaciones"] });
    },
  });
}

export function useCreateQrDelegacion(): { generarDelegacion: ReturnType<typeof useGenerarDelegacion> } {
  return { generarDelegacion: useGenerarDelegacion() };
}

export type { DelegacionResponse, EsquemaHijoCompletoResponse };
export type QrDelegacionResultado = QrDelegacion;
