import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Vacuna,
  VacunasFilter,
  VerificarVacunaInput,
  RechazarVacunaInput,
  HistorialFilter,
  VacunasPaginadas,
  VerificarEmpleadoInput,
  RegistrarVacunaAplicadaInput,
} from "@sncv/shared";
import {
  fetchHistorial,
  fetchVacuna,
  fetchVacunas,
  rechazarVacunaRequest,
  verificarVacunaRequest,
  verificarEmpleadoRequest,
  buscarInfanteRequest,
  fetchInfantePendientes,
  registrarVacunaAplicadaRequest,
} from "@/api/vacunas";
import { useTenant } from "@/hooks/use-tenant";

export const vacunasKeys = {
  all: ["vacunas"] as const,
  list: (tenantId: string | null, filter: Partial<VacunasFilter>) =>
    [...vacunasKeys.all, "list", tenantId ?? "none", filter] as const,
  detail: (tenantId: string | null, id: string) =>
    [...vacunasKeys.all, "detail", tenantId ?? "none", id] as const,
  historial: (tenantId: string | null, filter: Partial<HistorialFilter>) =>
    [...vacunasKeys.all, "historial", tenantId ?? "none", filter] as const,
  stats: (tenantId: string | null) => [...vacunasKeys.all, "stats", tenantId ?? "none"] as const,
};

export function useVacunas(filter: Partial<VacunasFilter>) {
  const { activeTenant } = useTenant();
  return useQuery({
    queryKey: vacunasKeys.list(activeTenant?.id ? String(activeTenant.id) : null, filter),
    queryFn: () => fetchVacunas(filter),
    enabled: Boolean(activeTenant),
  });
}

export function useVacuna(id: string | undefined) {
  const { activeTenant } = useTenant();
  return useQuery({
    queryKey: vacunasKeys.detail(activeTenant?.id ? String(activeTenant.id) : null, id ?? ""),
    queryFn: () => fetchVacuna(id!),
    enabled: Boolean(id && activeTenant),
  });
}

export function useHistorial(filter: Partial<HistorialFilter>) {
  const { activeTenant } = useTenant();
  return useQuery({
    queryKey: vacunasKeys.historial(activeTenant?.id ? String(activeTenant.id) : null, filter),
    queryFn: () => fetchHistorial(filter),
    enabled: Boolean(activeTenant),
  });
}

export function useDashboardStats() {
  const { activeTenant } = useTenant();
  const pendientes = useQuery({
    queryKey: [...vacunasKeys.stats(activeTenant?.id ? String(activeTenant.id) : null), "pendientes", "count"],
    queryFn: async () => {
      const { total } = await fetchVacunas({ estado: "pendiente_verificacion", limit: 1 });
      return total;
    },
    enabled: Boolean(activeTenant),
    refetchInterval: 30_000,
  });
  const verificadasHoy = useQuery({
    queryKey: [...vacunasKeys.stats(activeTenant?.id ? String(activeTenant.id) : null), "verificadas-hoy"],
    queryFn: async () => {
      const { total } = await fetchVacunas({ estado: "aplicada", limit: 1 });
      return total;
    },
    enabled: Boolean(activeTenant),
  });
  const rechazadasHoy = useQuery({
    queryKey: [...vacunasKeys.stats(activeTenant?.id ? String(activeTenant.id) : null), "rechazadas-hoy"],
    queryFn: async () => {
      const { total } = await fetchVacunas({ estado: "rechazada", limit: 1 });
      return total;
    },
    enabled: Boolean(activeTenant),
  });
  return { pendientes, verificadasHoy, rechazadasHoy };
}

export function useVerificarVacuna() {
  const qc = useQueryClient();
  const { activeTenant } = useTenant();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: VerificarVacunaInput }) =>
      verificarVacunaRequest(id, input),
    onSuccess: (vacuna: Vacuna) => {
      qc.invalidateQueries({ queryKey: vacunasKeys.all });
      qc.setQueryData(vacunasKeys.detail(activeTenant?.id ? String(activeTenant.id) : null, vacuna.id), vacuna);
      qc.setQueryData<VacunasPaginadas | undefined>(
        vacunasKeys.list(activeTenant?.id ? String(activeTenant.id) : null, { estado: "pendiente_verificacion" }),
        (prev) =>
          prev
            ? { ...prev, items: prev.items.filter((v) => v.id !== vacuna.id), total: Math.max(0, prev.total - 1) }
            : prev,
      );
    },
  });
}

export function useVerificarEmpleado() {
  return useMutation({
    mutationFn: (input: VerificarEmpleadoInput) => verificarEmpleadoRequest(input),
  });
}

export function useBuscarInfante(query: string) {
  const { activeTenant } = useTenant();
  return useQuery({
    queryKey: [...vacunasKeys.all, "buscar-infante", activeTenant?.id ? String(activeTenant.id) : null, query],
    queryFn: () => buscarInfanteRequest(query),
    enabled: Boolean(activeTenant) && query.trim().length >= 2,
  });
}

export function useInfantePendientes(infanteId: string | null) {
  const { activeTenant } = useTenant();
  return useQuery({
    queryKey: [...vacunasKeys.all, "infante-pendientes", activeTenant?.id ? String(activeTenant.id) : null, infanteId],
    queryFn: () => fetchInfantePendientes(infanteId!),
    enabled: Boolean(activeTenant) && Boolean(infanteId),
  });
}

export function useRegistrarVacuna() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: RegistrarVacunaAplicadaInput) => registrarVacunaAplicadaRequest(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: vacunasKeys.all });
    },
  });
}

export function useRechazarVacuna() {
  const qc = useQueryClient();
  const { activeTenant } = useTenant();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: RechazarVacunaInput }) =>
      rechazarVacunaRequest(id, input),
    onSuccess: (vacuna: Vacuna) => {
      qc.invalidateQueries({ queryKey: vacunasKeys.all });
      qc.setQueryData(vacunasKeys.detail(activeTenant?.id ? String(activeTenant.id) : null, vacuna.id), vacuna);
      qc.setQueryData<VacunasPaginadas | undefined>(
        vacunasKeys.list(activeTenant?.id ? String(activeTenant.id) : null, { estado: "pendiente_verificacion" }),
        (prev) =>
          prev
            ? { ...prev, items: prev.items.filter((v) => v.id !== vacuna.id), total: Math.max(0, prev.total - 1) }
            : prev,
      );
    },
  });
}
