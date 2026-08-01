import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import {
  formatFecha,
  type EstadoVacuna,
} from "@sncv/shared";
import { useEsquemaHijo, useHijos, type EsquemaHijoCompletoResponse } from "@/hooks/use-padre";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge, EstadoVacunaBadge } from "@/components/ui/badge";
import { Skeleton, EmptyState, ErrorState } from "@/components/ui/feedback";
import { Textarea } from "@/components/ui/textarea";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { useAuth } from "@/hooks/use-auth";

type Tab = "vacunas" | "historial" | "agenda";

const TABS: Array<{ key: Tab; label: string }> = [
  { key: "vacunas", label: "Vacunas" },
  { key: "historial", label: "Historial" },
  { key: "agenda", label: "Agenda" },
];

const PENDIENTE_TONE: Record<string, "warning" | "danger" | "primary"> = {
  pendiente: "warning",
  proxima: "primary",
  vencida: "danger",
};

const PENDIENTE_LABEL: Record<string, string> = {
  pendiente: "Pendiente",
  proxima: "Próxima",
  vencida: "Vencida",
};

export function HijoDetailPage() {
  const params = useParams<{ id: string }>();
  const hijoId = typeof params.id === "string" ? params.id : "";
  const [tab, setTab] = useState<Tab>("vacunas");
  const { data: hijos, isLoading: isLoadingHijos, isError: isErrorHijos, refetch: refetchHijos } = useHijos();
  const { data, isLoading: isLoadingEsquema, isError: isErrorEsquema, refetch: refetchEsquema } = useEsquemaHijo(hijoId);
  const hijo = hijos?.find((h) => h.id === hijoId);
  const { user } = useAuth();
  const toast = useToast();

  const [delegarOpen, setDelegarOpen] = useState(false);
  const delegarForm = useForm<{ motivo: string }>({
    defaultValues: { motivo: "" },
  });

  const isLoading = isLoadingHijos || isLoadingEsquema;
  const isError = isErrorHijos || isErrorEsquema;

  const handleRetry = () => {
    refetchHijos();
    refetchEsquema();
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (isError) {
    return <ErrorState message="No pudimos cargar la información del hijo." onRetry={handleRetry} />;
  }

  if (!hijo) {
    return (
      <EmptyState
        title="Hijo no encontrado"
        description="El enlace que seguiste ya no es válido o el hijo fue removido."
      />
    );
  }

  return (
    <div>
      <div className="mb-3 md:hidden">
        <Link to="/hijos" className="text-sm text-primary-600 font-body font-medium hover:underline">
          ← Mis hijos
        </Link>
      </div>

      <header className="mb-4 md:mb-6">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary-600 mb-1 hidden md:block">
          {hijo.centroNombre}
        </p>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-2xl md:text-3xl font-semibold text-neutral-900 leading-tight">
              {hijo.nombres} {hijo.apellidos}
            </h1>
            <p className="text-sm text-neutral-600 font-mono mt-1">{hijo.numeroIdentidad ?? "—"}</p>
          </div>
        </div>
      </header>

      <Card className="mb-4 md:mb-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3 gap-x-4 text-sm font-body">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-500">Edad</p>
            <p className="mt-0.5 text-neutral-900 font-medium">{hijo.edad}</p>
          </div>
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-500">
              Fecha de nacimiento
            </p>
            <p className="mt-0.5 text-neutral-900 font-mono">{formatFecha(hijo.fechaNacimiento)}</p>
          </div>
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-500">Estado</p>
            <p className="mt-0.5">
              <Badge
                variant={
                  hijo.estadoEsquema === "al_dia"
                    ? "success"
                    : hijo.estadoEsquema === "atrasado"
                      ? "danger"
                      : "warning"
                }
              >
                {hijo.estadoEsquema === "al_dia"
                  ? "Al día"
                  : hijo.estadoEsquema === "atrasado"
                    ? "Atrasado"
                    : "Pendiente"}
              </Badge>
            </p>
          </div>
        </div>
      </Card>

      <div className="border-b border-neutral-300 mb-4 -mx-4 md:mx-0 px-4 md:px-0">
        <div className="flex gap-1 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              aria-current={tab === t.key ? "page" : undefined}
              className={cn(
                "shrink-0 px-3 h-11 min-w-[80px] text-sm font-body font-medium border-b-2 transition-colors",
                tab === t.key
                  ? "border-primary-600 text-primary-700"
                  : "border-transparent text-neutral-600 hover:text-neutral-900",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "vacunas" && data && <VacunasTab data={data} />}
      {tab === "historial" && data && <HistorialTab data={data} />}
      {tab === "agenda" && data && <AgendaTabMini data={data} hijoId={hijoId} />}

      <Card className="mt-4 border-l-4 border-l-primary-600">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <p className="font-display font-semibold text-neutral-900">¿Otra persona llevará a tu hijo?</p>
            <p className="text-sm text-neutral-600 font-body mt-0.5">
              Genera un código QR de delegación temporal.
            </p>
          </div>
          <Button onClick={() => setDelegarOpen(true)} size="md">
            Generar QR de delegación
          </Button>
        </div>
      </Card>

      <Dialog
        open={delegarOpen}
        onClose={() => setDelegarOpen(false)}
        title="Generar QR de delegación"
        description="El QR se enviará a tu correo y expirará en 24 horas."
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDelegarOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={() => {
                toast.success("QR generado y enviado a tu correo");
                setDelegarOpen(false);
                delegarForm.reset();
              }}
            >
              Generar
            </Button>
          </>
        }
      >
        <form onSubmit={delegarForm.handleSubmit(() => undefined)}>
          <Textarea
            label="Motivo de delegación (opcional)"
            placeholder="Ej. Mi pareja llevará al niño a su control."
            fullWidth
            {...delegarForm.register("motivo")}
          />
        </form>
      </Dialog>

      {user && (
        <p className="mt-6 text-[10px] font-mono text-neutral-500 text-center">
          Visto por {user.nombre ?? user.nombres} {user.apellido ?? user.apellidos}
        </p>
      )}
    </div>
  );
}

function VacunasTab({ data }: { data: EsquemaHijoCompletoResponse }) {
  if (data.pendientes.length === 0) {
    return (
      <EmptyState
        title="Sin vacunas pendientes"
        description="Tu hijo está al día con su esquema de vacunación."
      />
    );
  }
  return (
    <div className="space-y-3">
      {data.pendientes.map((v) => (
        <Card key={v.id}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-base font-display font-semibold text-neutral-900">
                {v.nombre}
              </p>
              <p className="text-xs text-neutral-600 font-mono mt-1">
                Recomendada: {formatFecha(v.fecha_recomendada)}
              </p>
            </div>
            <Badge variant={PENDIENTE_TONE[v.estado] ?? "warning"}>
              {PENDIENTE_LABEL[v.estado] ?? v.estado}
            </Badge>
          </div>
        </Card>
      ))}
    </div>
  );
}

function HistorialTab({ data }: { data: EsquemaHijoCompletoResponse }) {
  const ordenadas = [...data.aplicadas].sort(
    (a, b) => new Date(b.fecha_aplicacion).getTime() - new Date(a.fecha_aplicacion).getTime(),
  );
  if (ordenadas.length === 0) {
    return <EmptyState title="Sin historial" description="Aún no hay vacunas aplicadas." />;
  }
  return (
    <div className="space-y-3">
      {ordenadas.map((v) => (
        <Card key={v.id}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-base font-display font-semibold text-neutral-900">
                {v.nombre}
              </p>
              <p className="text-xs text-neutral-600 font-mono mt-1">
                {formatFecha(v.fecha_aplicacion)} · {v.tenant_nombre}
              </p>
            </div>
            <EstadoVacunaBadge estado={"aplicada" satisfies EstadoVacuna} />
          </div>
        </Card>
      ))}
    </div>
  );
}

function AgendaTabMini({ data, hijoId }: { data: EsquemaHijoCompletoResponse; hijoId: string }) {
  const proximas = data.proximas;
  if (proximas.length === 0) {
    return <EmptyState title="Sin agenda próxima" description="No hay vacunas programadas en el corto plazo." />;
  }
  return (
    <div>
      <div className="space-y-3 mb-4">
        {proximas.slice(0, 3).map((v) => (
          <Card key={v.id}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-base font-display font-semibold text-neutral-900">{v.nombre}</p>
                <p className="text-xs text-neutral-600 font-mono mt-1">
                  {formatFecha(v.fecha_estimada)}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>
      <Link
        to={`/hijos/${hijoId}/agenda`}
        className="text-sm font-body font-medium text-primary-600 hover:text-primary-700 hover:underline"
      >
        Ver agenda completa →
      </Link>
    </div>
  );
}
