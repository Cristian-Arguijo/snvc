import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  formatFecha,
  formatFechaHora,
  rechazarVacunaSchema,
  type RechazarVacunaInput,
  type VerificarVacunaInput,
  verificarVacunaSchema,
} from "@sncv/shared";
import { useRechazarVacuna, useVacuna, useVerificarVacuna } from "@/hooks/use-vacunas";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardSubtitle, CardTitle } from "@/components/ui/card";
import { EstadoVacunaBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton, ErrorState, EmptyState } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { getApiErrorMessage } from "@/api/client";
import { Icon } from "@/components/ui/icon";

// Detalle de una vacuna pendiente. Aca el personal revisa los datos
// del paciente y decide si confirma (verifica) o rechaza el registro.
export function VacunaDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();
  const { data: vacuna, isLoading, isError, refetch } = useVacuna(id);
  const verificar = useVerificarVacuna();
  const rechazar = useRechazarVacuna();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [activePhoto, setActivePhoto] = useState<string | null>(null);

  const verificarForm = useForm<VerificarVacunaInput>({
    resolver: zodResolver(verificarVacunaSchema),
    defaultValues: { nota: "" },
  });
  const rechazarForm = useForm<RechazarVacunaInput>({
    resolver: zodResolver(rechazarVacunaSchema),
    defaultValues: { motivo: "" },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-2/3" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }
  if (isError) {
    return <ErrorState message="No pudimos cargar la vacuna." onRetry={() => void refetch()} />;
  }
  if (!vacuna) {
    return <EmptyState title="Vacuna no encontrada" description="Es posible que haya sido eliminada." />;
  }

  const isPending = vacuna.estado === "pendiente_verificacion";
  const canAct = isPending;

  // Confirma el registro: pasa a estado "aplicada" y queda en el historial
  const onVerificar = (values: VerificarVacunaInput) => {
    verificar.mutate(
      { id: vacuna.id, input: values },
      {
        onSuccess: () => {
          toast.success("Vacuna verificada");
          setConfirmOpen(false);
          verificarForm.reset();
          navigate("/vacunas");
        },
        onError: (err) => toast.error(getApiErrorMessage(err, "No se pudo verificar")),
      },
    );
  };

  // Rechaza el registro con un motivo obligatorio (queda guardado para el padre)
  const onRechazar = (values: RechazarVacunaInput) => {
    rechazar.mutate(
      { id: vacuna.id, input: values },
      {
        onSuccess: () => {
          toast.success("Vacuna rechazada");
          setRejectOpen(false);
          rechazarForm.reset();
          navigate("/vacunas");
        },
        onError: (err) => toast.error(getApiErrorMessage(err, "No se pudo rechazar")),
      },
    );
  };

  return (
    <div className="pb-24 md:pb-0">
      <div className="mb-4 hidden md:block">
        <Link to="/vacunas" className="text-sm text-primary-600 font-body font-medium hover:underline">
          ← Volver a pendientes
        </Link>
      </div>

      <PageHeader
        eyebrow={`Vacuna ${vacuna.id.toUpperCase()}`}
        title={vacuna.vacunaNombre}
        description={`${vacuna.vacunaNombre} · Dosis ${vacuna.numeroDosis}`}
        actions={<EstadoVacunaBadge estado={vacuna.estado} />}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5">
        <Card>
          <div className="flex items-start gap-3 mb-4">
            <div className="h-10 w-10 rounded-md bg-tint-cyan flex items-center justify-center shrink-0">
              <Icon name="baby" size={22} />
            </div>
            <div>
              <CardTitle>Paciente</CardTitle>
              <CardSubtitle>Datos del menor o titular</CardSubtitle>
            </div>
          </div>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 text-sm font-body">
            <dt className="text-neutral-600">Nombre</dt>
            <dd className="text-neutral-900 font-medium">`${vacuna.infante.nombres} ${vacuna.infante.apellidos}`</dd>
            <dt className="text-neutral-600">No. de Identidad</dt>
            <dd className="text-neutral-900 font-mono">{vacuna.infante.numeroIdentidad ?? "—"}</dd>
            <dt className="text-neutral-600">Fecha de nacimiento</dt>
            <dd className="text-neutral-900 font-mono">{formatFecha(vacuna.infante.fechaNacimiento)}</dd>
          </dl>
        </Card>

        <Card>
          <div className="flex items-start gap-3 mb-4">
            <div className="h-10 w-10 rounded-md bg-tint-cyan flex items-center justify-center shrink-0">
              <Icon name="syringe" size={22} />
            </div>
            <div>
              <CardTitle>Vacuna</CardTitle>
              <CardSubtitle>Datos del registro</CardSubtitle>
            </div>
          </div>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 text-sm font-body">
            <dt className="text-neutral-600">Tipo</dt>
            <dd className="text-neutral-900 font-medium">{vacuna.vacunaNombre}</dd>
            <dt className="text-neutral-600">Dosis</dt>
            <dd className="text-neutral-900 font-mono">{`Dosis ${vacuna.numeroDosis}`}</dd>
            <dt className="text-neutral-600">Centro</dt>
            <dd className="text-neutral-900">{vacuna.centroAplicacion?.nombre ?? "—"}</dd>
            <dt className="text-neutral-600">Aplicada</dt>
            <dd className="text-neutral-900 font-mono">{formatFecha(vacuna.fechaAplicada)}</dd>
          </dl>
        </Card>
      </div>

      {/*       <Card className="mt-4 md:mt-5">
        <div className="flex items-start gap-3 mb-4">
          <div className="h-10 w-10 rounded-md bg-tint-cyan flex items-center justify-center shrink-0">
            <Icon name="globe" size={22} />
          </div>
          <div>
            <CardTitle>Evidencia fotográfica</CardTitle>
            <CardSubtitle>
              {vacuna.evidencias.length} {vacuna.evidencias.length === 1 ? "imagen" : "imágenes"} adjuntas
            </CardSubtitle>
          </div>
        </div>
        {vacuna.evidencias.length === 0 ? (
          <p className="text-sm text-neutral-600 font-body">Sin evidencia fotográfica.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {vacuna.evidencias.map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => setActivePhoto(e.url)}
                className="aspect-[4/3] rounded-md border border-neutral-300 overflow-hidden hover:border-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
              >
                <img src={e.thumbnailUrl} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </Card> */}

      {(vacuna.validadoPor) && (
        <Card className="mt-4 md:mt-5 border-l-4 border-l-neutral-300">
          <CardTitle>Historial de validación</CardTitle>
          {vacuna.validadoPor && (
            <div className="mt-4">
              <p className="text-[10px] font-mono uppercase tracking-widest text-secondary-600">Verificada</p>
              <p className="text-sm font-body text-neutral-900 mt-1">
                `${vacuna.validadoPor.nombres} ${vacuna.validadoPor.apellidos}` · {formatFechaHora(vacuna.fechaValidacion)}
              </p>
            </div>
          )}
          {vacuna.estado === "rechazada" && vacuna.motivoRechazo && (
            <div className="mt-4">
              <p className="text-[10px] font-mono uppercase tracking-widest text-danger-600">Rechazada</p>
              <p className="text-sm font-body text-neutral-900 mt-1">
                {vacuna.validadoPor
                  ? `${vacuna.validadoPor.nombres} ${vacuna.validadoPor.apellidos}`
                  : "—"} · {formatFechaHora(vacuna.fechaValidacion)}
              </p>
              {vacuna.motivoRechazo && (
                <p className="mt-1 text-sm text-neutral-700 font-body">Motivo: {vacuna.motivoRechazo}</p>
              )}
            </div>
          )}
        </Card>
      )}

      <Card className="mt-4 md:mt-5">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Documento</CardTitle>
            <CardSubtitle>Genera una copia en PDF del registro validado.</CardSubtitle>
          </div>
          <Button variant="secondary" disabled title="Próximamente">
            Descargar PDF
          </Button>
        </div>
      </Card>

      {canAct && (
        <div className="hidden md:block mt-5 card-surface p-5 border-l-4 border-l-primary-600">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-display font-semibold text-neutral-900">Validar esta vacuna</p>
              <p className="text-sm text-neutral-700 font-body mt-0.5">
                Confirma o rechaza el registro. La decisión queda registrada con tu nombre y hora.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="danger" onClick={() => setRejectOpen(true)}>
                Rechazar
              </Button>
              <Button onClick={() => setConfirmOpen(true)}>Confirmar</Button>
            </div>
          </div>
        </div>
      )}

      {canAct && (
        <div className="md:hidden fixed bottom-0 inset-x-0 z-10 bg-white border-t border-neutral-300 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[0_-4px_12px_rgba(0,0,0,0.08)]">
          <div className="flex gap-2">
            <Button
              variant="danger"
              fullWidth
              size="lg"
              onClick={() => setRejectOpen(true)}
              className="flex-1"
            >
              Rechazar
            </Button>
            <Button
              fullWidth
              size="lg"
              onClick={() => setConfirmOpen(true)}
              className="flex-1"
            >
              Confirmar
            </Button>
          </div>
        </div>
      )}

      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Confirmar vacuna"
        description="La validación quedará registrada con tu nombre y la fecha actual."
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmOpen(false)} disabled={verificar.isPending}>
              Cancelar
            </Button>
            <Button onClick={verificarForm.handleSubmit(onVerificar)} loading={verificar.isPending}>
              Confirmar verificación
            </Button>
          </>
        }
      >
        <form onSubmit={verificarForm.handleSubmit(onVerificar)}>
          <Textarea
            label="Nota (opcional)"
            placeholder="Ej. Evidencia fotográfica clara, lote visible."
            error={verificarForm.formState.errors.nota?.message}
            fullWidth
            {...verificarForm.register("nota")}
          />
        </form>
      </Dialog>

      <Dialog
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        title="Rechazar vacuna"
        description="Indica el motivo. Este mensaje quedará registrado junto con el rechazo."
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setRejectOpen(false)} disabled={rechazar.isPending}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={rechazarForm.handleSubmit(onRechazar)} loading={rechazar.isPending}>
              Rechazar
            </Button>
          </>
        }
      >
        <form onSubmit={rechazarForm.handleSubmit(onRechazar)}>
          <Textarea
            label="Motivo de rechazo"
            placeholder="Mínimo 10 caracteres. Ej. La fotografía del carnet no es legible."
            error={rechazarForm.formState.errors.motivo?.message}
            hint="Describe qué debe corregirse para poder validar el registro."
            fullWidth
            {...rechazarForm.register("motivo")}
          />
        </form>
      </Dialog>

      <Dialog
        open={Boolean(activePhoto)}
        onClose={() => setActivePhoto(null)}
        title="Evidencia"
        size="lg"
        footer={
          <Button variant="secondary" onClick={() => setActivePhoto(null)}>
            Cerrar
          </Button>
        }
      >
        {activePhoto && (
          <img src={activePhoto} alt="Evidencia" className="rounded-md border border-neutral-300 w-full" />
        )}
      </Dialog>
    </div>
  );
}
