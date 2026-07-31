import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import { usePersonal } from "@/hooks/use-admin";
import { useTenant } from "@/hooks/use-tenant";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton, EmptyState, ErrorState } from "@/components/ui/feedback";
import { formatFecha } from "@sncv/shared";

export function AdminDashboardPage() {
  const { user } = useAuth();
  const { availableTenants } = useTenant();
  const { data, isLoading, isError, refetch } = usePersonal();

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-1/3" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      </div>
    );
  }

  if (isError) {
    return <ErrorState message="No pudimos cargar el personal." onRetry={() => void refetch()} />;
  }

  const items = data ?? [];
  const total = items.length;
  const activos = items.filter((p) => p.activo).length;
  const inactivos = total - activos;
  const ultimos = items.slice(0, 5);

  return (
    <div>
      <div className="mb-4 md:mb-6">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary-600 mb-1 hidden md:block">
          {user?.nombres} {user?.apellidos}
        </p>
        <h1 className="font-display text-2xl md:text-3xl font-semibold text-neutral-900 leading-tight">
          Panel de administración
        </h1>
        <p className="mt-1 text-sm text-neutral-600 font-body">
          Gestiona el personal de tus centros de salud.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-500">Total personal</p>
          <p className="mt-1 text-3xl font-display font-semibold text-neutral-900">{total}</p>
          <p className="mt-1 text-xs text-neutral-600 font-body">En {availableTenants.length} centro{availableTenants.length === 1 ? "" : "s"}</p>
        </Card>
        <Card>
          <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-500">Activos</p>
          <p className="mt-1 text-3xl font-display font-semibold text-secondary-600">{activos}</p>
          <p className="mt-1 text-xs text-neutral-600 font-body">Con acceso al sistema</p>
        </Card>
        <Card>
          <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-500">Inactivos</p>
          <p className="mt-1 text-3xl font-display font-semibold text-danger-600">{inactivos}</p>
          <p className="mt-1 text-xs text-neutral-600 font-body">Desactivados del sistema</p>
        </Card>
      </div>

      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-display font-semibold text-neutral-900">Personal reciente</h2>
        <Link to="/admin/personal/nuevo">
          <Button size="md">Crear nuevo personal</Button>
        </Link>
      </div>

      {ultimos.length === 0 ? (
        <EmptyState
          title="Sin personal registrado"
          description="Aún no creaste ninguna enfermera o enfermero en tus centros."
        />
      ) : (
        <Card padded>
          <ul className="divide-y divide-neutral-200">
            {ultimos.map((p) => (
              <li key={p.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-neutral-900">
                    {p.nombres} {p.apellidos}
                  </p>
                  <p className="text-xs text-neutral-600 font-mono mt-0.5">
                    {p.codigoEmpleado} · {p.centroNombre}
                  </p>
                </div>
                <div className="text-right">
                  <span
                    className={
                      "font-mono text-[10px] px-1.5 py-0.5 rounded " +
                      (p.activo
                        ? "bg-secondary-100 text-secondary-700"
                        : "bg-neutral-200 text-neutral-600")
                    }
                  >
                    {p.activo ? "Activo" : "Inactivo"}
                  </span>
                  <p className="text-[10px] text-neutral-500 font-mono mt-1">
                    {p.creadoEn ? formatFecha(p.creadoEn) : "—"}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
