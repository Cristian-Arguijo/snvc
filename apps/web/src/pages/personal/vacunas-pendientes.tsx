import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "@/i18n/i18n";
import {
  TIPOS_VACUNA,
  formatFecha,
  type TipoVacuna,
  type Vacuna,
} from "@sncv/shared";
import { useVacunas } from "@/hooks/use-vacunas";
import { useTenant } from "@/hooks/use-tenant";
import { PageHeader } from "@/components/ui/page-header";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { EstadoVacunaBadge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { Skeleton, EmptyState, ErrorState } from "@/components/ui/feedback";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/ui/icon";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

const PAGE_SIZE = 20;

function isTipoVacuna(v: string): v is TipoVacuna {
  return (TIPOS_VACUNA as readonly string[]).includes(v);
}

// Bandeja de vacunas que el personal registro y todavia esperan
// verificacion. Se puede filtrar por tipo de vacuna y buscar por
// paciente, identidad, lote o nombre de la vacuna.
export function VacunasPendientesPage() {
  const { t } = useTranslation();
  const { activeTenant } = useTenant();
  const [vacunaNombre, setVacunaNombre] = useState("");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 200);
  const [cursor, setCursor] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filter = useMemo(
    () => ({
      estado: "pendiente_verificacion" as const,
      vacunaNombre: isTipoVacuna(vacunaNombre) ? vacunaNombre : undefined,
      cursor: cursor ?? undefined,
      limit: PAGE_SIZE,
    }),
    [vacunaNombre, cursor],
  );

  const { data, isLoading, isError, refetch } = useVacunas(filter);

  // Filtro de texto en el cliente (el filtro por tipo de vacuna ya
  // viene aplicado desde la API, este solo busca dentro de esa pagina)
  const filteredItems = useMemo(() => {
    if (!data?.items) return [];
    if (!debouncedSearch) return data.items;
    const q = debouncedSearch.toLowerCase();
    return data.items.filter(
      (v) =>
        `${v.infante.nombres} ${v.infante.apellidos}`.toLowerCase().includes(q) ||
        (v.infante.numeroIdentidad ?? "").toLowerCase().includes(q) ||
        v.vacunaNombre.toLowerCase().includes(q) ||
        (v.observaciones ?? "").toLowerCase().includes(q),
    );
  }, [data?.items, debouncedSearch]);

  const resetCursor = () => setCursor(null);
  const clearFilters = () => {
    setSearch("");
    setVacunaNombre("");
    resetCursor();
  };
  const activeFilterCount = vacunaNombre ? 1 : 0;

  return (
    <div>
      <PageHeader
        eyebrow={activeTenant?.nombre}
        title={t("personal.pendingVaccines.title", "Vacunas pendientes")}
        description={t(
          "personal.pendingVaccines.description",
          "Bandeja de vacunas registradas por el personal que esperan tu verificación.",
        )}
        actions={
          <div className="flex items-center gap-2 px-3 h-9 rounded-md border border-neutral-300 bg-white">
            <Icon name="clock" size={18} />
            <span className="text-sm font-body text-neutral-700">{t("personal.pendingVaccines.title", "Vacunas pendientes")}</span>
          </div>
        }
      />

      <div className="card-surface p-4 mb-4">
        <div className="grid grid-cols-12 gap-3 hidden md:grid">
          <div className="col-span-5">
            <Input
              label={t("personal.pendingVaccines.search", "Search")}
              placeholder={t("personal.pendingVaccines.search_placeholder", "Paciente, RUT, lote o vacuna")}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                resetCursor();
              }}
            />
          </div>
          <div className="col-span-3">
            <Select
              label={t("personal.pendingVaccines.vaccine_type", "Vaccine type")}
              value={vacunaNombre}
              onChange={(v) => {
                setVacunaNombre(v);
                resetCursor();
              }}
              options={[{ value: "", label: t("personal.pendingVaccines.all", "All") }, ...TIPOS_VACUNA.map((t) => ({ value: t, label: t }))]}
            />
          </div>
          <div className="col-span-1 flex items-end">
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs text-neutral-600 font-body hover:text-neutral-900 pb-2.5"
            >
              {t("personal.pendingVaccines.clear", "Clear")}
            </button>
          </div>
        </div>

        <div className="md:hidden space-y-3">
          <Input
            label={t("personal.pendingVaccines.search", "Search")}
            placeholder={t("personal.pendingVaccines.search_placeholder", "Paciente, RUT, lote o vacuna")}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              resetCursor();
            }}
          />
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="w-full h-12 inline-flex items-center justify-between px-4 rounded-md border-2 border-neutral-300 bg-white text-base font-body text-neutral-700"
          >
            <span className="flex items-center gap-2">
              <span aria-hidden>⚙</span>
              {t("personal.pendingVaccines.filters_title", "Filters")}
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
        title={t("personal.pendingVaccines.filters_title", "Filters")}
        footer={
          <div className="flex gap-2">
            {activeFilterCount > 0 && (
              <Button variant="secondary" fullWidth onClick={clearFilters}>
                {t("personal.pendingVaccines.clear", "Clear")}
              </Button>
            )}
            <Button fullWidth onClick={() => setFiltersOpen(false)}>
              {t("personal.pendingVaccines.apply", "Apply")}
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Select
            label={t("personal.pendingVaccines.vaccine_type", "Vaccine type")}
            value={vacunaNombre}
            onChange={(v) => {
              setVacunaNombre(v);
              resetCursor();
            }}
            options={[{ value: "", label: t("personal.pendingVaccines.all", "All") }, ...TIPOS_VACUNA.map((t) => ({ value: t, label: t }))]}
          />
        </div>
      </BottomSheet>

      {isError ? (
        <ErrorState message={t("personal.pendingVaccines.error_load", "We couldn't load pending vaccines.")} onRetry={() => void refetch()} />
      ) : isLoading ? (
        <div className="card-surface p-6 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <EmptyState
          title={t("personal.pendingVaccines.empty_title", "No pending items")}
          description={t(
            "personal.pendingVaccines.empty_description",
            "There are no vaccines matching the applied filters.",
          )}
        />
      ) : (
        <>
          <div className="hidden md:block">
            <Table>
              <THead>
                <TR>
                  <TH>Paciente</TH>
                  <TH>Tipo de vacuna</TH>
                  <TH>Lote</TH>
                  <TH>Aplicada</TH>
                  <TH>Estado</TH>
                  <TH className="text-right">Acción</TH>
                </TR>
              </THead>
              <TBody>
                {filteredItems.map((v) => (
                  <TR key={v.id}>
                    <TD>
                      <p className="font-medium text-neutral-900">{v.infante.nombres} {v.infante.apellidos}</p>
                      <p className="text-xs text-neutral-600 font-mono">{v.infante.numeroIdentidad ?? "—"}</p>
                    </TD>
                    <TD className="text-neutral-700">{v.vacunaNombre}</TD>
                    <TD className="font-mono text-xs text-neutral-700">Dosis {v.numeroDosis}</TD>
                    <TD className="text-neutral-700">{v.centroAplicacion?.nombre ?? "—"}</TD>
                    <TD className="text-neutral-700 font-mono text-xs">{formatFecha(v.fechaAplicada)}</TD>
                    <TD>
                      <EstadoVacunaBadge estado={v.estado} />
                    </TD>
                    <TD className="text-right">
                      <Link
                        to={`/vacunas/${v.id}`}
                        className="text-sm font-body font-medium text-primary-600 hover:text-primary-700 hover:underline"
                      >
                        {t("personal.pendingVaccines.review", "Review →")}
                      </Link>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </div>

          <div className="md:hidden space-y-3">
            {filteredItems.map((v) => (
              <VacunaCardMobile key={v.id} vacuna={v} />
            ))}
          </div>
        </>
      )}

      {data && data.items.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm font-body text-neutral-600">
          <span>
            {filteredItems.length} de {data.total} {t("personal.pendingVaccines.total_label", "pending")}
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

function VacunaCardMobile({ vacuna }: { vacuna: Vacuna }) {
  return (
    <Link
      to={`/vacunas/${vacuna.id}`}
      aria-label={`Revisar vacuna de ${vacuna.infante.nombres} ${vacuna.infante.apellidos}`}
      className="block active:scale-[0.99] transition-transform"
    >
      <Card className="active:bg-neutral-50 min-h-[88px] flex items-center gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-lg font-display font-semibold text-neutral-900 truncate">
            {vacuna.infante.nombres} {vacuna.infante.apellidos}
          </p>
          <p className="text-sm text-neutral-600 font-mono mt-0.5 truncate">
            {vacuna.infante.numeroIdentidad ?? "—"}
          </p>
          <p className="text-xs text-neutral-500 font-body mt-1 truncate">
            {vacuna.vacunaNombre} · {vacuna.centroAplicacion?.nombre ?? "—"} · {formatFecha(vacuna.fechaAplicada)}
          </p>
        </div>
        <EstadoVacunaBadge estado={vacuna.estado} />
        <span aria-hidden className="text-neutral-400 text-xl ml-1">›</span>
      </Card>
    </Link>
  );
}
