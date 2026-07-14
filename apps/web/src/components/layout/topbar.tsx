import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ROLES_LABELS } from "@sncv/shared";
import { useAuth } from "@/hooks/use-auth";
import { useTenant } from "@/hooks/use-tenant";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";

export function TopBar() {
  const { user, logout } = useAuth();
  const { activeTenant, availableTenants, setActiveTenantById } = useTenant();
  const navigate = useNavigate();
  const location = useLocation();
  const [tenantMenuOpen, setTenantMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const tenantRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (tenantRef.current && !tenantRef.current.contains(e.target as Node)) setTenantMenuOpen(false);
      if (userRef.current && !userRef.current.contains(e.target as Node)) setUserMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  if (!user) return null;

  const initials = `${user.nombre?.[0] ?? user.nombres?.[0] ?? ""}${user.apellido?.[0] ?? user.apellidos?.[0] ?? ""}`.toUpperCase();

  const onLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const breadcrumb = deriveBreadcrumb(location.pathname);

  return (
    <header className="h-16 border-b border-neutral-300 bg-white px-8 flex items-center justify-between sticky top-0 z-10">
      <nav aria-label="Ruta de navegación" className="flex items-center gap-2 text-sm font-body">
        {breadcrumb.map((b, i) => (
          <span key={b.path} className="flex items-center gap-2">
            {i > 0 && <span className="text-neutral-300" aria-hidden>/</span>}
            <span
              className={cn(
                i === breadcrumb.length - 1 ? "text-neutral-900 font-medium" : "text-neutral-600",
              )}
            >
              {b.label}
            </span>
          </span>
        ))}
      </nav>

      <div className="flex items-center gap-3">
        {activeTenant && (
          <div ref={tenantRef} className="relative">
            <button
              type="button"
              onClick={() => setTenantMenuOpen((v) => !v)}
              className="flex items-center gap-2 h-9 px-3 rounded-md border border-neutral-300 hover:bg-neutral-100 text-sm font-body"
            >
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary-600" aria-hidden />
              <span className="font-medium text-neutral-900">{activeTenant.nombre}</span>
              <span className="text-neutral-500" aria-hidden>▾</span>
            </button>
            {tenantMenuOpen && availableTenants.length > 0 && (
              <div className="absolute right-0 top-full mt-1 w-72 bg-white border border-neutral-300 rounded-lg shadow-md py-1 z-20">
                <p className="px-3 py-2 text-[10px] font-mono uppercase tracking-widest text-neutral-500">
                  Centros disponibles
                </p>
                {availableTenants.map((t) => (
                  <button
                    key={String(t.id)}
                    type="button"
                    onClick={() => {
                      setActiveTenantById(String(t.id));
                      setTenantMenuOpen(false);
                    }}
                    className={cn(
                      "w-full text-left px-3 py-2 text-sm font-body hover:bg-neutral-100",
                      String(t.id) === String(activeTenant.id) && "bg-tint-cyan",
                    )}
                  >
                    <p className="font-medium text-neutral-900">{t.nombre}</p>
                    <p className="text-xs text-neutral-600 font-mono">
                      {t.codigo} · {t.direccion ?? t.comuna ?? "Centro de salud"}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div ref={userRef} className="relative">
          <button
            type="button"
            onClick={() => setUserMenuOpen((v) => !v)}
            className="flex items-center gap-2.5 hover:bg-neutral-100 rounded-md pr-3 pl-1.5 py-1"
          >
            <span
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-tint-cyan text-primary-700 font-display font-semibold text-sm"
              aria-hidden
            >
              {initials}
            </span>
            <div className="text-left">
              <p className="text-sm font-body font-medium text-neutral-900 leading-tight">
                {user.nombre ?? user.nombres} {user.apellido ?? user.apellidos}
              </p>
              <p className="text-[11px] text-neutral-600 font-mono leading-tight mt-0.5">
                {ROLES_LABELS[user.rol]}
              </p>
            </div>
          </button>
          {userMenuOpen && (
            <div className="absolute right-0 top-full mt-1 w-64 bg-white border border-neutral-300 rounded-lg shadow-md py-1 z-20">
              <div className="px-3 py-3 border-b border-neutral-200">
                <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 mb-1">Sesión</p>
                <p className="text-sm text-neutral-900 font-body">{user.email ?? "—"}</p>
                <p className="text-xs text-neutral-600 font-mono mt-0.5">{user.run ?? user.numeroIdentidad}</p>
              </div>
              <div className="p-2">
                <Button variant="ghost" size="sm" fullWidth onClick={onLogout}>
                  Cerrar sesión
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

function deriveBreadcrumb(pathname: string): Array<{ path: string; label: string }> {
  const trail: Array<{ path: string; label: string }> = [{ path: "/", label: "Inicio" }];
  if (pathname.startsWith("/dashboard")) trail.push({ path: "/dashboard", label: "Dashboard" });
  else if (pathname.startsWith("/vacunas/")) {
    trail.push({ path: "/vacunas", label: "Vacunas pendientes" });
    trail.push({ path: pathname, label: "Detalle" });
  } else if (pathname.startsWith("/vacunas")) {
    trail.push({ path: "/vacunas", label: "Vacunas pendientes" });
  } else if (pathname.startsWith("/historial")) {
    trail.push({ path: "/historial", label: "Historial" });
  }
  return trail;
}
