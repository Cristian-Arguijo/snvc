import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import { usePersonal } from "@/hooks/use-admin";
import { useTenant } from "@/hooks/use-tenant";
import { useTranslation } from "@/i18n/i18n";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton, EmptyState, ErrorState } from "@/components/ui/feedback";
import { Icon, type IconName } from "@/components/ui/icon";
import { formatFecha } from "@sncv/shared";

// Panel principal del administrador. Resume cuanto personal tiene
// registrado (total, activo e inactivo) y muestra los ultimos 5 que
// se crearon.
export function AdminDashboardPage() {
  const { t } = useTranslation();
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
    return (
      <ErrorState
        message={t("admin.dashboard.error_load", "No pudimos cargar el personal.")}
        onRetry={() => void refetch()}
      />
    );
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
          {t("admin.dashboard.title", "Panel de administración")}
        </h1>
        <p className="mt-1 text-sm text-neutral-600 font-body">
          {t("admin.dashboard.description", "Gestiona el personal de tus centros de salud.")}
        </p>
      </div>

      {/* Metricas rapidas del panel: total, activos e inactivos */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <MetricCard
          icon="users"
          color="#00B1DB"
          label={t("admin.dashboard.total_staff", "Total personal")}
          value={total}
          description={t("admin.dashboard.center_count", "En {count} centro{plural}")
            .replace("{count}", String(availableTenants.length))
            .replace("{plural}", availableTenants.length === 1 ? "" : "s")}
        />
        <MetricCard
          icon="check-circle"
          color="#00C73D"
          label={t("admin.dashboard.active", "Activos")}
          value={activos}
          description={t("admin.dashboard.access", "Con acceso al sistema")}
        />
        <MetricCard
          icon="x-circle"
          color="#DB473C"
          label={t("admin.dashboard.inactive", "Inactivos")}
          value={inactivos}
          description={t("admin.dashboard.disabled", "Desactivados del sistema")}
        />
      </div>

      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-display font-semibold text-neutral-900">{t("admin.dashboard.recent_staff", "Personal reciente")}</h2>
        <Link to="/admin/personal/nuevo">
          <Button size="md">{t("admin.dashboard.create_new_staff", "Crear nuevo personal")}</Button>
        </Link>
      </div>

      {ultimos.length === 0 ? (
        <EmptyState
          title={t("admin.dashboard.no_staff.title", "Sin personal registrado")}
          description={t(
            "admin.dashboard.no_staff.description",
            "Aún no creaste ninguna enfermera o enfermero en tus centros.",
          )}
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
                    {p.activo ? t("admin.dashboard.active", "Activo") : t("admin.dashboard.inactive", "Inactivo")}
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

// Tarjeta chica con icono, numero y descripcion. Se usa para las 3
// metricas de arriba (total, activos, inactivos).
interface MetricCardProps {
  icon: IconName;
  color: string;
  label: string;
  value: number;
  description: string;
}

function MetricCard({ icon, color, label, value, description }: MetricCardProps) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-500">{label}</p>
          <p className="mt-1 text-3xl font-display font-semibold text-neutral-900">{value}</p>
          <p className="mt-1 text-xs text-neutral-600 font-body">{description}</p>
        </div>
        <div
          className="h-10 w-10 rounded-md flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${color}1A`, color }}
          aria-hidden
        >
          <Icon name={icon} size={22} />
        </div>
      </div>
    </Card>
  );
}
