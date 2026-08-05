import { Link } from "react-router-dom";
import { type EstadoEsquema } from "@sncv/shared";
import { useTranslation } from "@/i18n/i18n";
import { useHijos } from "@/hooks/use-padre";
import { useTenant } from "@/hooks/use-tenant";
import { Card } from "@/components/ui/card";
import { Skeleton, EmptyState, ErrorState } from "@/components/ui/feedback";
import { EstadoEsquemaBadge } from "@/components/ui/estado-badge";

// Orden de prioridad para mostrar primero a los hijos que necesitan
// atencion (atrasados primero, al dia al final)
const ESTADO_ORDEN: Record<EstadoEsquema, number> = {
  atrasado: 0,
  pendiente: 1,
  al_dia: 2,
};

// Lista de hijos del padre/encargado logueado, ordenados por estado
// del esquema de vacunacion.
export function HijosPage() {
  const { t } = useTranslation();
  const { activeTenant } = useTenant();
  const { data, isLoading, isError, refetch } = useHijos();

  const hijosOrdenados = [...(data ?? [])].sort(
    (a, b) => ESTADO_ORDEN[a.estadoEsquema] - ESTADO_ORDEN[b.estadoEsquema],
  );

  return (
    <div>
      <div className="mb-4 md:mb-6">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary-600 mb-1 hidden md:block">
          {activeTenant?.nombre ?? "—"}
        </p>
        <h1 className="font-display text-[28px] md:text-3xl font-semibold text-neutral-900 leading-tight">
          {t("parent.title_my_children", "My children")}
        </h1>
        <p className="mt-2 text-base md:text-sm text-neutral-600 font-body">
          {t("parent.description_my_children", "Vaccines, schedule and delegation for your registered children.")}
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-[88px] w-full" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState message={t("parent.errors.load_children", "We couldn't load your children.")} onRetry={refetch} />
      ) : hijosOrdenados.length === 0 ? (
        <EmptyState
          title={t("parent.no_children_title", "No registered children")}
          description={t("parent.no_children_description", "You don't have registered children in this center.")}
        />
      ) : (
        <>
          <div className="md:hidden space-y-3">
            {hijosOrdenados.map((hijo) => (
              <HijoListItem key={hijo.id} hijo={hijo} />
            ))}
          </div>

          <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {hijosOrdenados.map((hijo) => (
              <HijoCardDesktop key={hijo.id} hijo={hijo} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function HijoListItem({ hijo }: { hijo: NonNullable<ReturnType<typeof useHijos>["data"]>[number] }) {
  const { t } = useTranslation();

  return (
    <Link
      to={`/hijos/${hijo.id}`}
      aria-label={t("parent.child_detail.view_detail", "View details of {name}", { name: `${hijo.nombres} ${hijo.apellidos}` })}
      className="block active:scale-[0.99] transition-transform"
    >
      <Card className="active:bg-neutral-50 min-h-[88px] flex items-center gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-lg font-display font-semibold text-neutral-900 truncate">
            {hijo.nombres} {hijo.apellidos}
          </p>
          <p className="text-sm text-neutral-600 font-mono mt-0.5 truncate">
            {hijo.numeroIdentidad} · {hijo.edad}
          </p>
        </div>
        <EstadoEsquemaBadge estado={hijo.estadoEsquema} />
        <span aria-hidden className="text-neutral-400 text-xl ml-1">›</span>
      </Card>
    </Link>
  );
}

function HijoCardDesktop({ hijo }: { hijo: NonNullable<ReturnType<typeof useHijos>["data"]>[number] }) {
  const { t } = useTranslation();

  return (
    <Link
      to={`/hijos/${hijo.id}`}
      aria-label={t("parent.child_detail.view_detail", "View details of {name}", { name: `${hijo.nombres} ${hijo.apellidos}` })}
      className="block transition-transform hover:-translate-y-0.5"
    >
      <Card className="hover:border-primary-300 transition-colors h-full">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-lg font-display font-semibold text-neutral-900">
              {hijo.nombres} {hijo.apellidos}
            </p>
            <p className="text-xs text-neutral-600 font-mono mt-0.5">{hijo.numeroIdentidad}</p>
          </div>
          <EstadoEsquemaBadge estado={hijo.estadoEsquema} />
        </div>
        <div className="mt-4 pt-4 border-t border-neutral-200 grid grid-cols-2 gap-y-2 text-sm font-body">
          <span className="text-neutral-500">{t("parent.child_detail.age", "Age")}</span>
          <span className="text-neutral-900 font-medium">{hijo.edad}</span>
          <span className="text-neutral-500">{t("parent.child_detail.center", "Center")}</span>
          <span className="text-neutral-900 truncate">{hijo.centroNombre}</span>
        </div>
      </Card>
    </Link>
  );
}
