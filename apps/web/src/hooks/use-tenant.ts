import { useContext } from "react";
import { TenantContext, type TenantContextValue } from "@/store/tenant-context";

export function useTenant(): TenantContextValue {
  const ctx = useContext(TenantContext);
  if (!ctx) throw new Error("useTenant debe usarse dentro de <TenantProvider>");
  return ctx;
}
