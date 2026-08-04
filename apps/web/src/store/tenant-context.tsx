import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchCentros } from "@/api/tenants";
import { useAuth } from "@/hooks/use-auth";
import { setActiveCentroId } from "@/api/client";

export interface ActiveTenant {
  id: string | number;
  tenantId: string;
  nombre: string;
  codigo: string;
  tipo?: string | null;
  direccion?: string | null;
  telefono?: string | null;
  municipioId?: number | null;
  region?: string | null;
  comuna?: string | null;
  activo: boolean;
  creadoEn?: string | null;
}

export interface TenantContextValue {
  activeTenant: ActiveTenant | null;
  availableTenants: ActiveTenant[];
  isLoading: boolean;
  setActiveTenantById: (tenantId: string) => void;
}

export const TenantContext = createContext<TenantContextValue | null>(null);

interface TenantProviderProps {
  children: ReactNode;
}

function centrosToActive(
  centros: Awaited<ReturnType<typeof fetchCentros>>,
): ActiveTenant[] {
  return centros
    .filter((c) => c.activo)
    .map((c) => ({
      id: c.id,
      tenantId: String(c.id),
      nombre: c.nombre,
      codigo: c.codigo,
      tipo: c.tipo ?? null,
      direccion: c.direccion ?? null,
      telefono: c.telefono ?? null,
      municipioId: c.municipioId ?? null,
      activo: c.activo,
      creadoEn: c.creadoEn ?? null,
    }));
}

export function TenantProvider({ children }: TenantProviderProps) {
  const { user, status } = useAuth();
  const [activeTenantId, setActiveTenantId] = useState<string | null>(null);

  const isAuthed = status === "authed";

  const centrosQuery = useQuery({
    queryKey: ["centros", user?.id],
    queryFn: fetchCentros,
    enabled: isAuthed && Boolean(user),
    staleTime: 5 * 60_000,
  });

  const availableTenants = useMemo<ActiveTenant[]>(
    () => (centrosQuery.data ? centrosToActive(centrosQuery.data) : []),
    [centrosQuery.data],
  );

  useEffect(() => {
    if (availableTenants.length === 0) {
      setActiveTenantId(null);
      return;
    }
    if (!activeTenantId || !availableTenants.some((t) => t.tenantId === activeTenantId)) {
      setActiveTenantId(availableTenants[0]!.tenantId);
    }
  }, [availableTenants, activeTenantId]);



  const activeTenant = useMemo(
    () => availableTenants.find((t) => t.tenantId === activeTenantId) ?? null,
    [availableTenants, activeTenantId],
  );

  useEffect(() => {
  setActiveCentroId(activeTenant?.tenantId ?? null);
  }, [activeTenant]);
  
  const setActiveTenantById = useCallback((tenantId: string) => {
    setActiveTenantId(tenantId);
  }, []);

  const value = useMemo<TenantContextValue>(
    () => ({
      activeTenant,
      availableTenants,
      isLoading: centrosQuery.isLoading,
      setActiveTenantById,
    }),
    [activeTenant, availableTenants, centrosQuery.isLoading, setActiveTenantById],
  );

  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>;
}
