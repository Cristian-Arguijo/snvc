import { Link } from "react-router-dom";
import { type EstadoEsquema } from "@sncv/shared";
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
          Mis hijos
        </h1>
        <p className="mt-2 text-base md:text-sm text-neutral-600 font-body">
          Vacunas, esquema y delegación para tus hijos registrados.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-[88px] w-full" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState message="No pudimos cargar tus hijos." onRetry={refetch} />
      ) : hijosOrdenados.length === 0 ? (
        <EmptyState
          title="Sin hijos registrados"
          description="No tenés hijos registrados en este centro."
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
  return (
    <Link
      to={`/hijos/${hijo.id}`}
      aria-label={`Ver detalle de ${hijo.nombres} ${hijo.apellidos}`}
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
  return (
    <Link
      to={`/hijos/${hijo.id}`}
      aria-label={`Ver detalle de ${hijo.nombres} ${hijo.apellidos}`}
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
          <span className="text-neutral-500">Edad</span>
          <span className="text-neutral-900 font-medium">{hijo.edad}</span>
          <span className="text-neutral-500">Centro</span>
          <span className="text-neutral-900 truncate">{hijo.centroNombre}</span>
        </div>
      </Card>
    </Link>
  );
}
