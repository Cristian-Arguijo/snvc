import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ESTADOS_VACUNA,
  formatFechaHora,
  type Vacuna,
} from "@sncv/shared";
import { useHistorial } from "@/hooks/use-vacunas";
import { useTenant } from "@/hooks/use-tenant";
import { PageHeader } from "@/components/ui/page-header";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { EstadoVacunaBadge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Skeleton, EmptyState, ErrorState } from "@/components/ui/feedback";
import { Icon } from "@/components/ui/icon";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BottomSheet } from "@/components/ui/bottom-sheet";

const PAGE_SIZE = 20;

type ResultadoHistorial = typeof ESTADOS_VACUNA.APLICADA | typeof ESTADOS_VACUNA.RECHAZADA;

// Lista de vacunas ya verificadas o rechazadas, para consulta y
// auditoria. Se puede filtrar por resultado y por rango de fechas.
export function HistorialPage() {
  const { activeTenant } = useTenant();
  // El filtro "resultado" tambien se lee de la URL para poder
  // llegar aca desde un link del dashboard (ej. ?resultado=verificada)
  const [searchParams, setSearchParams] = useSearchParams();
  const initialResultado = (searchParams.get("resultado") as string | null) === "verificada"
    ? ESTADOS_VACUNA.APLICADA
    : ((searchParams.get("resultado") as ResultadoHistorial | null) ?? ESTADOS_VACUNA.APLICADA);

  const [resultado, setResultado] = useState<ResultadoHistorial>(initialResultado);
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [cursor, setCursor] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filter = useMemo(
    () => ({
      resultado,
      desde: desde || undefined,
      hasta: hasta || undefined,
      cursor: cursor ?? undefined,
      limit: PAGE_SIZE,
    }),
    [resultado, desde, hasta, cursor],
  );

  const { data, isLoading, isError, refetch } = useHistorial(filter);

  const updateResultado = (v: ResultadoHistorial) => {
    setResultado(v);
    setCursor(null);
    setSearchParams({ resultado: v });
  };

  const clearDates = () => {
    setDesde("");
    setHasta("");
    setCursor(null);
  };

  const activeFilterCount = (desde ? 1 : 0) + (hasta ? 1 : 0);

  return (
    <div>
      <PageHeader
        eyebrow={activeTenant?.nombre}
        title="Historial"
        description="Vacunas verificadas o rechazadas por tu equipo."
        actions={
          <div className="flex items-center gap-2 px-3 h-9 rounded-md border border-neutral-300 bg-white">
            <Icon name="history" size={18} />
            <span className="text-sm font-body text-neutral-700">Historial</span>
          </div>
        }
      />

      <div className="card-surface p-4 mb-4">
        <div className="grid grid-cols-12 gap-3 hidden md:grid">
          <div className="col-span-3">
            <Select
              label="Resultado"
              value={resultado}
              onChange={(v) => updateResultado(v as ResultadoHistorial)}
              options={[
                { value: ESTADOS_VACUNA.APLICADA, label: "Verificadas" },
                { value: ESTADOS_VACUNA.RECHAZADA, label: "Rechazadas" },
              ]}
            />
          </div>
          <div className="col-span-3">
            <Input
              label="Desde"
              type="date"
              value={desde}
              onChange={(e) => {
                setDesde(e.target.value);
                setCursor(null);
              }}
            />
          </div>
          <div className="col-span-3">
            <Input
              label="Hasta"
              type="date"
              value={hasta}
              onChange={(e) => {
                setHasta(e.target.value);
                setCursor(null);
              }}
            />
          </div>
          <div className="col-span-3 flex items-end">
            <button
              type="button"
              onClick={clearDates}
              className="text-xs text-neutral-600 font-body hover:text-neutral-900 pb-2.5"
            >
              Limpiar fechas
            </button>
          </div>
        </div>

        <div className="md:hidden space-y-3">
          <Select
            label="Resultado"
            value={resultado}
            onChange={(v) => updateResultado(v as ResultadoHistorial)}
            options={[
              { value: ESTADOS_VACUNA.APLICADA, label: "Verificadas" },
              { value: ESTADOS_VACUNA.RECHAZADA, label: "Rechazadas" },
            ]}
          />
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="w-full h-12 inline-flex items-center justify-between px-4 rounded-md border-2 border-neutral-300 bg-white text-base font-body text-neutral-700"
          >
            <span className="flex items-center gap-2">
              <span aria-hidden>📅</span>
              Fechas
              {activeFilterCount > 0 && (
                <span className="font-mono text-xs bg-primary-100 text-primary-700 px-1.5 py-0.5 rounded">
                  {activeFilterCount}
                </span>
              )}
            </span>
            <span aria-hidden>▾</span>
          </button>
        </div>
      </div>

      <BottomSheet
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title="Filtros de fecha"
        footer={
          <div className="flex gap-2">
            {activeFilterCount > 0 && (
              <Button variant="secondary" fullWidth onClick={clearDates}>
                Limpiar
              </Button>
            )}
            <Button fullWidth onClick={() => setFiltersOpen(false)}>
              Aplicar
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Input
            label="Desde"
            type="date"
            value={desde}
            onChange={(e) => {
              setDesde(e.target.value);
              setCursor(null);
            }}
          />
          <Input
            label="Hasta"
            type="date"
            value={hasta}
            onChange={(e) => {
              setHasta(e.target.value);
              setCursor(null);
            }}
          />
        </div>
      </BottomSheet>

      {isError ? (
        <ErrorState message="No pudimos cargar el historial." onRetry={() => void refetch()} />
      ) : isLoading ? (
        <div className="card-surface p-6 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          title="Sin registros"
          description="No hay vacunas con el resultado seleccionado en el rango de fechas."
        />
      ) : (
        <>
          <div className="hidden md:block">
            <Table>
              <THead>
                <TR>
                  <TH>Paciente</TH>
                  <TH>Tipo</TH>
                  <TH>Lote</TH>
                  <TH>Centro</TH>
                  <TH>Validada por</TH>
                  <TH>Fecha</TH>
                  <TH>Estado</TH>
                </TR>
              </THead>
              <TBody>
                {data.items.map((v) => {
                  const validatedBy = v.validadoPor;
                  const validatedAt = v.fechaValidacion;
                  return (
                    <TR key={v.id}>
                      <TD>
                        <p className="font-medium text-neutral-900">{`${v.infante.nombres} ${v.infante.apellidos}`}</p>
                        <p className="text-xs text-neutral-600 font-mono">{v.infante.numeroIdentidad ?? "—"}</p>
                      </TD>
                      <TD className="text-neutral-700">{v.vacunaNombre}</TD>
                      <TD className="font-mono text-xs text-neutral-700">{`Dosis ${v.numeroDosis}`}</TD>
                      <TD className="text-neutral-700">{v.centroAplicacion?.nombre ?? "—"}</TD>
                      <TD className="text-neutral-700">{validatedBy
                        ? `${validatedBy.nombres} ${validatedBy.apellidos}`
                        : "—"}</TD>
                      <TD className="text-neutral-700 font-mono text-xs">{formatFechaHora(validatedAt)}</TD>
                      <TD>
                        <EstadoVacunaBadge estado={v.estado} />
                      </TD>
                    </TR>
                  );
                })}
              </TBody>
            </Table>
          </div>

          <div className="md:hidden space-y-3">
            {data.items.map((v) => (
              <HistorialCardMobile key={v.id} vacuna={v} />
            ))}
          </div>
        </>
      )}

      {data && data.items.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm font-body text-neutral-600">
          <span>
            {data.items.length} de {data.total}{" "}
            {resultado === ESTADOS_VACUNA.APLICADA ? "verificadas" : "rechazadas"}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCursor(null)}
              disabled={!cursor}
              className="px-3 h-11 min-w-[44px] rounded-md border border-neutral-300 text-neutral-700 disabled:text-neutral-300 disabled:cursor-not-allowed hover:bg-neutral-100"
            >
              ← Primera
            </button>
            <button
              type="button"
              onClick={() => data.nextCursor && setCursor(data.nextCursor)}
              disabled={!data.nextCursor}
              className="px-3 h-11 min-w-[44px] rounded-md border border-neutral-300 text-neutral-700 disabled:text-neutral-300 disabled:cursor-not-allowed hover:bg-neutral-100"
            >
              Siguiente →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function HistorialCardMobile({ vacuna }: { vacuna: Vacuna }) {
  const validatedBy = vacuna.validadoPor;
  const validatedAt = vacuna.fechaValidacion;
  return (
    <Card className="min-h-[88px] flex items-center gap-3">
      <div className="flex-1 min-w-0">
        <p className="text-lg font-display font-semibold text-neutral-900 truncate">
          `${vacuna.infante.nombres} ${vacuna.infante.apellidos}`
        </p>
        <p className="text-sm text-neutral-600 font-mono mt-0.5 truncate">
          {vacuna.infante.numeroIdentidad ?? "—"}
        </p>
        <p className="text-xs text-neutral-500 font-body mt-1 truncate">
          {vacuna.vacunaNombre} · {validatedBy
            ? `${validatedBy.nombres} ${validatedBy.apellidos}`
            : "—"} · {formatFechaHora(validatedAt)}
        </p>
      </div>
      <EstadoVacunaBadge estado={vacuna.estado} />
      <span aria-hidden className="text-neutral-400 text-xl ml-1">›</span>
    </Card>
  );
}
