import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  formatFecha,
  type EstadoVacuna,
} from "@sncv/shared";
import { useTranslation } from "@/i18n/i18n";
import { useEsquemaHijo, useHijos, type EsquemaHijoCompletoResponse } from "@/hooks/use-padre";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge, EstadoVacunaBadge } from "@/components/ui/badge";
import { Skeleton, EmptyState, ErrorState } from "@/components/ui/feedback";
import { cn } from "@/lib/cn";
import { useAuth } from "@/hooks/use-auth";

// Las 3 pestanas del detalle: vacunas pendientes, historial de
// aplicadas y agenda de proximas fechas
type Tab = "vacunas" | "historial" | "agenda";

const TABS: Tab[] = ["vacunas", "historial", "agenda"];

const PENDIENTE_TONE: Record<string, "warning" | "danger" | "primary"> = {
  pendiente: "warning",
  proxima: "primary",
  vencida: "danger",
};

const STATUS_LABEL_KEY: Record<string, "parent.child_detail.pending" | "parent.child_detail.upcoming" | "parent.child_detail.overdue"> = {
  pendiente: "parent.child_detail.pending",
  proxima: "parent.child_detail.upcoming",
  vencida: "parent.child_detail.overdue",
};

// Detalle de un hijo especifico: datos basicos arriba y abajo las
// 3 pestanas (vacunas, historial, agenda) con la info de su esquema.
export function HijoDetailPage() {
  const params = useParams<{ id: string }>();
  const { t } = useTranslation();
  const hijoId = typeof params.id === "string" ? params.id : "";
  const [tab, setTab] = useState<Tab>("vacunas");
  const { data: hijos, isLoading: isLoadingHijos, isError: isErrorHijos, refetch: refetchHijos } = useHijos();
  const { data, isLoading: isLoadingEsquema, isError: isErrorEsquema, refetch: refetchEsquema } = useEsquemaHijo(hijoId);
  // No hay endpoint para traer un solo hijo, asi que se busca dentro
  // de la lista completa que ya se pidio con useHijos()
  const hijo = hijos?.find((h) => h.id === hijoId);
  const { user } = useAuth();
  const navigate = useNavigate();
  const tabs = TABS.map((key) => ({
    key,
    label: t(`parent.child_detail.tabs.${key}`, key === "vacunas" ? "Vaccines" : key === "historial" ? "History" : "Schedule"),
  }));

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
    return <ErrorState message={t("parent.errors.load_child_detail", "We couldn't load the child's information.")} onRetry={handleRetry} />;
  }

  if (!hijo) {
    return (
      <EmptyState
        title={t("parent.child_detail.not_found_title", "Child not found")}
        description={t("parent.child_detail.not_found_description", "The link you followed is no longer valid or the child was removed.")}
      />
    );
  }

  return (
    <div>
      <div className="mb-3 md:hidden">
        <Link to="/hijos" className="text-sm text-primary-600 font-body font-medium hover:underline">
          ← {t("common.back", "Back")} {t("parent.title_my_children", "My children")}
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
            <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-500">{t("parent.child_detail.age", "Age")}</p>
            <p className="mt-0.5 text-neutral-900 font-medium">{hijo.edad}</p>
          </div>
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-500">
              {t("parent.child_detail.birthdate", "Birth date")}
            </p>
            <p className="mt-0.5 text-neutral-900 font-mono">{formatFecha(hijo.fechaNacimiento)}</p>
          </div>
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-500">{t("parent.child_detail.status", "Status")}</p>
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
                  ? t("parent.child_detail.active", "Up to date")
                  : hijo.estadoEsquema === "atrasado"
                    ? t("parent.child_detail.overdue", "Overdue")
                    : t("parent.child_detail.pending", "Pending")}
              </Badge>
            </p>
          </div>
        </div>
      </Card>

      <div className="border-b border-neutral-300 mb-4 -mx-4 md:mx-0 px-4 md:px-0">
        <div className="flex gap-1 overflow-x-auto">
          {tabs.map((tabItem) => (
            <button
              key={tabItem.key}
              type="button"
              onClick={() => setTab(tabItem.key)}
              aria-current={tab === tabItem.key ? "page" : undefined}
              className={cn(
                "shrink-0 px-3 h-11 min-w-[80px] text-sm font-body font-medium border-b-2 transition-colors",
                tab === tabItem.key
                  ? "border-primary-600 text-primary-700"
                  : "border-transparent text-neutral-600 hover:text-neutral-900",
              )}
            >
              {tabItem.label}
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
            <p className="font-display font-semibold text-neutral-900">{t("parent.child_detail.delegation_card_title", "Another person taking your child?")}</p>
            <p className="text-sm text-neutral-600 font-body mt-0.5">
              {t("parent.child_detail.delegation_card_description", "Generate a temporary delegation QR.")}
            </p>
          </div>
          <Button onClick={() => navigate("/qr")} size="md">
            {t("parent.child_detail.generate_qr", "Generate delegation QR")}
          </Button>
        </div>
      </Card>

      {user && (
        <p className="mt-6 text-[10px] font-mono text-neutral-500 text-center">
          {t("parent.child_detail.viewed_by", "Viewed by {name}", {
            name: `${user.nombre ?? user.nombres} ${user.apellido ?? user.apellidos}`,
          })}
        </p>
      )}
    </div>
  );
}

function VacunasTab({ data }: { data: EsquemaHijoCompletoResponse }) {
  const { t } = useTranslation();

  if (data.pendientes.length === 0) {
    return (
      <EmptyState
        title={t("parent.child_detail.no_pending_title", "No pending vaccines")}
        description={t("parent.child_detail.no_pending_description", "Your child is up to date with their vaccination schedule.")}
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
                {t("parent.child_detail.recommended", "Recommended:")} {formatFecha(v.fecha_recomendada)}
              </p>
            </div>
            <Badge variant={PENDIENTE_TONE[v.estado] ?? "warning"}>
              {t(STATUS_LABEL_KEY[v.estado] ?? "parent.child_detail.pending", v.estado)}
            </Badge>
          </div>
        </Card>
      ))}
    </div>
  );
}

function HistorialTab({ data }: { data: EsquemaHijoCompletoResponse }) {
  const { t } = useTranslation();
  const ordenadas = [...data.aplicadas].sort(
    (a, b) => new Date(b.fechaAplicacion).getTime() - new Date(a.fechaAplicacion).getTime(),
  );
  if (ordenadas.length === 0) {
    return <EmptyState title={t("parent.child_detail.no_history_title", "No history")} description={t("parent.child_detail.no_history_description", "There are no administered vaccines yet.")} />;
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
                {formatFecha(v.fechaAplicacion)} · {v.centroNommbre}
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
  const { t } = useTranslation();
  const proximas = data.proximas;
  if (proximas.length === 0) {
    return <EmptyState title={t("parent.agenda_empty_title", "No upcoming schedule")} description={t("parent.agenda_empty_description", "There are no vaccines scheduled in the near future.")} />;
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
        {t("parent.child_detail.view_full_schedule", "View full schedule →")}
      </Link>
    </div>
  );
}
