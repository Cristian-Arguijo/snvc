import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { usePersonal, useDesactivarPersonal, useActivarPersonal } from "@/hooks/use-admin";
import { useToast } from "@/components/ui/toast";
import { useTranslation } from "@/i18n/i18n";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton, EmptyState, ErrorState } from "@/components/ui/feedback";
import { Dialog } from "@/components/ui/dialog";
import { formatFecha } from "@sncv/shared";
import { getApiErrorMessage } from "@/api/client";

// Lista de personal de salud del administrador, con filtro por
// estado (activo/inactivo) y busqueda por nombre, DNI o codigo.
export function AdminPersonalPage() {
  const { t } = useTranslation();
  const toast = useToast();
  const [activoFilter, setActivoFilter] = useState<"" | "true" | "false">("");
  // target guarda a quien se va a desactivar mientras se confirma en el dialog
  const [target, setTarget] = useState<{ id: string; nombre: string } | null>(null);
  const [search, setSearch] = useState("")
  const trimmedSearch = search.trim()

  // La busqueda solo se manda a la API si tiene al menos 2 caracteres,
  // para no pegarle a la base de datos con cada tecla
  const { data, isLoading, isError, refetch } = usePersonal({
    ...(activoFilter ? { activo: activoFilter === "true" } : {}),
    ...(trimmedSearch.length >= 2 ? { q: trimmedSearch } : {}),
  });
  const desactivar = useDesactivarPersonal();
  const activar = useActivarPersonal();

  // Reactiva de una vez, sin dialog de confirmacion (a diferencia de
  // desactivar, esto no le quita acceso a nadie asi que es de bajo riesgo)
  const onActivar = (p: { id: string; nombres: string; apellidos: string }) => {
    activar.mutate(p.id, {
      onSuccess: () => toast.success(`${p.nombres} ${p.apellidos} reactivado`),
      onError: (err) => toast.error(getApiErrorMessage(err, "No se pudo reactivar")),
    });
  };

  const items = data ?? [];

  return (
    <div>
      <div className="mb-4 md:mb-6 flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-semibold text-neutral-900 leading-tight">
            {t("admin.personal.title", "Personal de salud")}
          </h1>
          <p className="mt-1 text-sm text-neutral-600 font-body">
            {t("admin.personal.description", "Enfermeras y enfermeros vinculados a tus centros.")}
          </p>
        </div>
        <Link to="/admin/personal/nuevo">
          <Button size="md">{t("admin.personal.create_new", "Crear nuevo")}</Button>
        </Link>
      </div>

      <div className="mb-4 card-surface p-4">
        <div className="flex items-center gap-3">
          <label className="text-sm font-body text-neutral-700">{t("admin.personal.status_label", "Estado:")}</label>
          <div className="flex gap-2">
            {[
              { v: "" as const, label: t("admin.personal.filter_all", "Todos") },
              { v: "true" as const, label: t("admin.personal.filter_active", "Activos") },
              { v: "false" as const, label: t("admin.personal.filter_inactive", "Inactivos") },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => setActivoFilter(opt.v)}
                className={
                  "h-9 px-3 rounded-md text-sm font-body border " +
                  (activoFilter === opt.v
                    ? "bg-primary-600 text-white border-primary-600"
                    : "bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-100")
                }
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="mb-4">
        <Input
          label={t("admin.personal.search_label", "Búsqueda")}
          placeholder={t(
            "admin.personal.search_placeholder",
            "Buscar por nombre, DNI o código (mín. 2 caracteres)",
          )}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          fullWidth
        />
        {trimmedSearch.length > 0 && trimmedSearch.length < 2 && (
          <p className="mt-1 text-xs text-neutral-500 font-body">
            {t(
              "admin.personal.search_help",
              "Escribe al menos 2 caracteres para buscar.",
            )}
          </p>
        )}
      </div>

      {isLoading ? (
        <div className="card-surface p-6 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          message={t("admin.personal.error_load", "No pudimos cargar el personal.")}
          onRetry={() => void refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title={t("admin.personal.no_staff", "Sin personal")}
          description={
            activoFilter === "false"
              ? t("admin.personal.no_inactive", "No hay personal inactivo.")
              : activoFilter === "true"
                ? t("admin.personal.no_active", "No hay personal activo.")
                : t("admin.personal.no_any", "Aún no creaste personal en tus centros.")
          }
        />
      ) : (
        <Card padded={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm font-body">
              <thead className="bg-neutral-100 text-neutral-700">
                <tr>
                        <th className="text-left px-4 py-3 font-medium">{t("admin.personal.table.name", "Nombre")}</th>
                  <th className="text-left px-4 py-3 font-medium">{t("admin.personal.table.identity", "No. Identidad")}</th>
                  <th className="text-left px-4 py-3 font-medium">{t("admin.personal.table.code", "Código")}</th>
                  <th className="text-left px-4 py-3 font-medium">{t("admin.personal.table.center", "Centro")}</th>
                  <th className="text-left px-4 py-3 font-medium">{t("admin.personal.table.status", "Estado")}</th>
                  <th className="text-left px-4 py-3 font-medium">{t("admin.personal.table.created", "Creado")}</th>
                  <th className="text-right px-4 py-3 font-medium">{t("admin.personal.table.action", "Acción")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {items.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-medium text-neutral-900">
                      {p.nombres} {p.apellidos}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-neutral-700">{p.numeroIdentidad}</td>
                    <td className="px-4 py-3 font-mono text-xs text-neutral-700">{p.codigoEmpleado}</td>
                    <td className="px-4 py-3 text-neutral-700">{p.centroNombre}</td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          "font-mono text-[10px] px-1.5 py-0.5 rounded " +
                          (p.activo
                            ? "bg-secondary-100 text-secondary-700"
                            : "bg-neutral-200 text-neutral-600")
                        }
                      >
                        {p.activo ? t("admin.personal.active", "Activo") : t("admin.personal.inactive", "Inactivo")}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-neutral-600">
                      {p.creadoEn ? formatFecha(p.creadoEn) : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {p.activo ? (
                        <button
                          type="button"
                          onClick={() =>
                            setTarget({ id: p.id, nombre: `${p.nombres} ${p.apellidos}` })
                          }
                          className="text-sm font-body font-medium text-danger-600 hover:text-danger-700 hover:underline"
                        >
                          Desactivar
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onActivar(p)}
                          disabled={activar.isPending}
                          className="text-sm font-body font-medium text-secondary-600 hover:text-secondary-700 hover:underline disabled:opacity-50"
                        >
                          Activar
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Dialog
        open={Boolean(target)}
        onClose={() => (desactivar.isPending ? null : setTarget(null))}
        title={t("admin.personal.deactivate_title", "Desactivar personal")}
        description={target ? t("admin.personal.deactivate_description", "Vas a desactivar a {name}. No podrá iniciar sesión hasta que se reactive.",).replace("{name}", target.nombre) : ""}
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setTarget(null)} disabled={desactivar.isPending}>
              {t("admin.personal.cancel", "Cancelar")}
            </Button>
            <Button
              variant="danger"
              loading={desactivar.isPending}
              onClick={() => {
                if (!target) return
                desactivar.mutate(target.id, {
                  onSuccess: () => {
                    toast.success(t("admin.personal.deactivation_success", "Personal desactivado"))
                    setTarget(null)
                  },
                  onError: (err) => toast.error(getApiErrorMessage(err, t("admin.personal.deactivation_error", "No se pudo desactivar"))),
                })
              }}
            >
              {t("admin.personal.deactivate_confirm", "Desactivar")}
            </Button>
          </>
        }
      >
        <p className="text-sm text-neutral-700 font-body">
          Esta acción cambia el estado del personal a <strong>inactivo</strong> en el sistema.
          La cuenta deja de poder iniciar sesión inmediatamente. Los registros históricos no se borran.
        </p>
      </Dialog>
    </div>
  );
}
