import { Link, useParams } from "react-router-dom";
import { diferenciaDias, formatFecha } from "@sncv/shared";
import { useTranslation } from "@/i18n/i18n";
import { useEsquemaHijo, useHijos } from "@/hooks/use-padre";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton, EmptyState, ErrorState } from "@/components/ui/feedback";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";

// Agenda completa de vacunas proximas de un hijo, ordenadas por
// fecha mas cercana primero.
export function AgendaPage() {
  const params = useParams<{ id: string }>();
  const hijoId = typeof params.id === "string" ? params.id : "";
  const { t } = useTranslation();
  const { data: hijos } = useHijos();
  const { data, isLoading, isError, refetch } = useEsquemaHijo(hijoId);
  const hijo = hijos?.find((h) => h.id === hijoId);

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  if (isError) {
    return <ErrorState message={t("parent.errors.load_schedule", "We couldn't load the schedule.")} onRetry={refetch} />;
  }

  if (!data) {
    return <EmptyState title={t("parent.agenda_no_data_title", "No schedule data")} description={t("parent.agenda_no_data_description", "No information was found for the child.")} />;
  }

  const hoy = new Date().toISOString();
  const ordenadas = [...data.proximas].sort(
    (a, b) => new Date(a.fecha_estimada).getTime() - new Date(b.fecha_estimada).getTime(),
  );

  return (
    <div>
      <div className="mb-3 md:hidden">
        <Link
          to={`/hijos/${hijoId}`}
          className="text-sm text-primary-600 font-body font-medium hover:underline"
        >
          ← {t("common.back", "Back")}
        </Link>
      </div>

      <header className="mb-4 md:mb-6">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary-600 mb-1 hidden md:block">
          {hijo?.nombres} {hijo?.apellidos}
        </p>
        <h1 className="font-display text-2xl md:text-3xl font-semibold text-neutral-900 leading-tight">
          {t("parent.agenda_title", "Vaccine schedule")}
        </h1>
        <p className="mt-1 text-sm text-neutral-600 font-body">
          {t("parent.agenda_description", "Upcoming recommended vaccines according to the national schedule.")}
        </p>
      </header>

      {ordenadas.length === 0 ? (
        <EmptyState title={t("parent.agenda_empty_title", "No upcoming schedule")} description={t("parent.agenda_empty_description", "There are no vaccines scheduled in the near future.")} />
      ) : (
        <>
          <div className="md:hidden space-y-3">
            {ordenadas.map((v) => {
              const dias = diferenciaDias(hoy, v.fecha_estimada);
              return <AgendaCardMobile key={v.id} nombre={v.nombre} fecha={v.fecha_estimada} dias={dias} />;
            })}
          </div>
          <div className="hidden md:block card-surface overflow-hidden">
            <Table>
              <THead>
                <TR>
                  <TH>{t("parent.schedule_table.vaccine", "Vaccine")}</TH>
                  <TH>{t("parent.schedule_table.recommended_date", "Recommended date")}</TH>
                  <TH>{t("parent.schedule_table.status", "Status")}</TH>
                  <TH className="text-right">{t("parent.schedule_table.days", "Days")}</TH>
                </TR>
              </THead>
              <TBody>
                {ordenadas.map((v) => {
                  const dias = diferenciaDias(hoy, v.fecha_estimada);
                  return <AgendaRow key={v.id} nombre={v.nombre} fecha={v.fecha_estimada} dias={dias} />;
                })}
              </TBody>
            </Table>
          </div>
        </>
      )}
    </div>
  );
}

// Muestra un color distinto segun que tan cerca (o vencida) esta la fecha
function EstadoPorDias({ dias }: { dias: number }) {
  const { t } = useTranslation();

  if (dias < 0) {
    return (
      <Badge variant="danger">
        {t("parent.status_days.overdue", "{days} day(s) overdue", { days: Math.abs(dias) })}
      </Badge>
    );
  }
  if (dias < 7) {
    return <Badge variant="warning">{t("parent.status_days.days", "{days} day(s)", { days: dias })}</Badge>;
  }
  return <Badge variant="primary">{t("parent.status_days.scheduled", "In {days} day(s)", { days: dias })}</Badge>;
}

function AgendaCardMobile({ nombre, fecha, dias }: { nombre: string; fecha: string; dias: number }) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-base font-display font-semibold text-neutral-900">{nombre}</p>
          <p className="text-xs text-neutral-600 font-mono mt-1">{formatFecha(fecha)}</p>
        </div>
        <EstadoPorDias dias={dias} />
      </div>
    </Card>
  );
}

function AgendaRow({ nombre, fecha, dias }: { nombre: string; fecha: string; dias: number }) {
  const { t } = useTranslation();

  return (
    <TR>
      <TD>
        <p className="font-medium text-neutral-900">{nombre}</p>
      </TD>
      <TD className="font-mono text-xs text-neutral-700">{formatFecha(fecha)}</TD>
      <TD>
        {dias < 0 ? (
          <Badge variant="danger">{t("parent.child_detail.overdue", "Overdue")}</Badge>
        ) : dias < 7 ? (
          <Badge variant="warning">{t("parent.child_detail.upcoming", "Upcoming")}</Badge>
        ) : (
          <Badge variant="primary">{t("parent.child_detail.schedule", "Scheduled")}</Badge>
        )}
      </TD>
      <TD className="text-right font-mono text-xs">
        <EstadoPorDias dias={dias} />
      </TD>
    </TR>
  );
}
