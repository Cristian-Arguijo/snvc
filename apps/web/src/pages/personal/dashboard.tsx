import { Link } from "react-router-dom";
import { useDashboardStats } from "@/hooks/use-vacunas";
import { useAuth } from "@/hooks/use-auth";
import { useTenant } from "@/hooks/use-tenant";
import { useTranslation } from "@/i18n/i18n";
import { Card, CardSubtitle, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/feedback";
import { Icon, type IconName } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";

// Pantalla principal del personal de salud. Muestra el saludo, las
// 3 metricas del centro activo (pendientes, verificadas, rechazadas)
// y accesos rapidos a las tareas del dia.
export function DashboardPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { activeTenant } = useTenant();
  // Trae los 3 numeros del dashboard en paralelo (uno por KPI)
  const { pendientes, verificadasHoy, rechazadasHoy } = useDashboardStats();

  const fullName = user ? `${user.nombre ?? user.nombres} ${user.apellido ?? user.apellidos}`.trim() : "";

  return (
    <div>
      <PageHeader
        eyebrow={activeTenant?.nombre ?? "—"}
        title={t("personal.dashboard.greeting", "Hola, {name}", { name: fullName })}
        description={t("personal.dashboard.description", "Resumen de actividad en tu centro de salud.")}
        actions={
          <div className="flex items-center gap-2 px-3 h-9 rounded-md border border-neutral-300 bg-white">
            <Icon name="dashboard" size={18} />
            <span className="text-sm font-body text-neutral-700">{t("personal.dashboard.title", "Dashboard")}</span>
          </div>
        }
      />

      <div className="mb-6 md:mb-8">
        <Link to="/vacunas/registrar">
          <Button size="lg" leadingIcon={<Icon name="syringe" size={18} />}>
            Registrar vacuna aplicada
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-5">
        <KpiCard
          label={t("personal.dashboard.label_pending", "PENDIENTES")}
          value={pendientes.data}
          loading={pendientes.isLoading}
          color="#FFAE00"
          icon="clock"
          to="/vacunas"
          cta={t("personal.dashboard.cta_review", "Revisar pendientes")}
        />
        <KpiCard
          label={t("personal.dashboard.label_verified", "VERIFICADAS")}
          value={verificadasHoy.data}
          loading={verificadasHoy.isLoading}
          color="#00E545"
          icon="check-circle"
          to="/historial?resultado=verificada"
          cta={t("personal.dashboard.cta_history", "Ver historial")}
        />
        <KpiCard
          label={t("personal.dashboard.label_rejected", "RECHAZADAS")}
          value={rechazadasHoy.data}
          loading={rechazadasHoy.isLoading}
          color="#FF0000"
          icon="x-circle"
          to="/historial?resultado=rechazada"
          cta={t("personal.dashboard.cta_history", "Ver historial")}
        />
      </div>

      <div className="mt-6 md:mt-8 grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
        <Card>
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-md bg-tint-cyan flex items-center justify-center shrink-0">
              <Icon name="id" size={22} />
            </div>
            <div>
              <CardTitle>{t("personal.dashboard.current_shift", "Tu turno")}</CardTitle>
              <CardSubtitle>
                {t("personal.dashboard.current_shift_subtitle", "Sesión iniciada como")} <span className="font-mono">{fullName}</span>
              </CardSubtitle>
            </div>
          </div>
          <dl className="mt-5 grid grid-cols-2 gap-y-3 text-sm font-body">
            <dt className="text-neutral-600">{t("personal.dashboard.role", "Rol")}</dt>
            <dd className="text-neutral-900 font-medium">{t("personal.dashboard.role_value", "Personal de salud")}</dd>
            <dt className="text-neutral-600">{t("personal.dashboard.active_center", "Centro activo")}</dt>
            <dd className="text-neutral-900 font-medium">{activeTenant?.nombre ?? "—"}</dd>
            <dt className="text-neutral-600">{t("personal.dashboard.address", "Dirección")}</dt>
            <dd className="text-neutral-900 font-medium">{activeTenant?.direccion ?? activeTenant?.comuna ?? "—"}</dd>
            <dt className="text-neutral-600">{t("personal.dashboard.rut", "RUT")}</dt>
            <dd className="text-neutral-900 font-mono">{user?.run ?? user?.numeroIdentidad ?? "—"}</dd>
          </dl>
        </Card>

        <Card>
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-md bg-tint-cyan flex items-center justify-center shrink-0">
              <Icon name="info" size={22} />
            </div>
            <div>
              <CardTitle>{t("personal.dashboard.tasks_title", "¿Qué hago aquí?")}</CardTitle>
              <CardSubtitle>{t("personal.dashboard.tasks_subtitle", "Tus tareas principales")}</CardSubtitle>
            </div>
          </div>
          <ol className="mt-5 space-y-2.5 text-sm font-body text-neutral-700 list-decimal list-inside">
            <li>{t("personal.dashboard.task_1", "Revisa la bandeja de pendientes cada mañana.")}</li>
            <li>{t("personal.dashboard.task_2", "Para cada vacuna, abre el detalle, revisa la información y confirma o rechaza.")}</li>
            <li>{t("personal.dashboard.task_3", "Las rechazadas quedan registradas con motivo; las confirmadas alimentan el historial del paciente.")}</li>
            <li>{t("personal.dashboard.task_4", "Consulta el historial para auditorías.")}</li>
          </ol>
        </Card>
      </div>
    </div>
  );
}

interface KpiCardProps {
  label: string;
  value: number | undefined;
  loading: boolean;
  color: string;
  icon: IconName;
  to: string;
  cta: string;
}

// Tarjeta reutilizable para cada metrica del dashboard (pendientes,
// verificadas, rechazadas). El icono y el numero usan el mismo color
// para que se entienda de un vistazo que representa cada tarjeta.
function KpiCard({ label, value, loading, color, icon, to, cta }: KpiCardProps) {
  return (
    <Card className="relative overflow-hidden">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs md:text-[10px] font-mono uppercase tracking-widest text-neutral-600">{label}</p>
          {loading ? (
            <Skeleton className="h-16 w-28 mt-3" />
          ) : (
            <p
              className="mt-2 font-display font-bold font-mono leading-none"
              style={{ color, fontSize: "clamp(3rem, 10vw, 4rem)" }}
            >
              {value ?? 0}
            </p>
          )}
          <Link
            to={to}
            className="mt-3 md:mt-4 inline-flex items-center text-base md:text-sm font-body font-medium hover:underline min-h-[44px] py-2"
            style={{ color }}
          >
            {cta} →
          </Link>
        </div>
        <div
          className="h-14 w-14 md:h-12 md:w-12 rounded-md flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${color}1A`, color }}
          aria-hidden
        >
          <Icon name={icon} size={28} />
        </div>
      </div>
    </Card>
  );
}
