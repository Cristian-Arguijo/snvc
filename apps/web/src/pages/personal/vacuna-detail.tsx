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
import { useTranslation } from "@/i18n/i18n";

// Detalle de una vacuna pendiente. Aca el personal revisa los datos
// del paciente y decide si confirma (verifica) o rechaza el registro.
export function VacunaDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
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
    return <ErrorState message={t("personal.vaccineDetail.error_load", "We couldn't load the vaccine.")} onRetry={() => void refetch()} />;
  }
  if (!vacuna) {
    return <EmptyState title={t("personal.vaccineDetail.not_found_title", "Vaccine not found")} description={t("personal.vaccineDetail.not_found_description", "It may have been removed.")} />;
  }

  const isPending = vacuna.estado === "pendiente_verificacion";
  const canAct = isPending;

  // Confirma el registro: pasa a estado "aplicada" y queda en el historial
  const onVerificar = (values: VerificarVacunaInput) => {
    verificar.mutate(
      { id: vacuna.id, input: values },
      {
        onSuccess: () => {
          toast.success(t("personal.vaccineDetail.verification_success", "Vaccine verified"));
          setConfirmOpen(false);
          verificarForm.reset();
          navigate("/vacunas");
        },
        onError: (err) => toast.error(getApiErrorMessage(err, t("personal.vaccineDetail.verification_error", "Could not verify the vaccine"))),
      },
    );
  };

  // Rechaza el registro con un motivo obligatorio (queda guardado para el padre)
  const onRechazar = (values: RechazarVacunaInput) => {
    rechazar.mutate(
      { id: vacuna.id, input: values },
      {
        onSuccess: () => {
          toast.success(t("personal.vaccineDetail.rejection_success", "Vaccine rejected"));
          setRejectOpen(false);
          rechazarForm.reset();
          navigate("/vacunas");
        },
        onError: (err) => toast.error(getApiErrorMessage(err, t("personal.vaccineDetail.rejection_error", "Could not reject the vaccine"))),
      },
    );
  };

  return (
    <div className="pb-24 md:pb-0">
      <div className="mb-4 hidden md:block">
        <Link to="/vacunas" className="text-sm text-primary-600 font-body font-medium hover:underline">
          {t("personal.vaccineDetail.back", "← Back to pending")}
        </Link>
      </div>

      <PageHeader
        eyebrow={t("personal.vaccineDetail.eyebrow", "Vaccine {{id}}", { id: vacuna.id.toUpperCase() })}
        title={vacuna.vacunaNombre}
        description={t("personal.vaccineDetail.header_description", "{vaccine} · Dose {dose}", {
          vaccine: vacuna.vacunaNombre,
          dose: vacuna.numeroDosis,
        })}
        actions={<EstadoVacunaBadge estado={vacuna.estado} />}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5">
        <Card>
          <div className="flex items-start gap-3 mb-4">
            <div className="h-10 w-10 rounded-md bg-tint-cyan flex items-center justify-center shrink-0">
              <Icon name="baby" size={22} />
            </div>
            <div>
              <CardTitle>{t("personal.vaccineDetail.patient_title", "Patient")}</CardTitle>
              <CardSubtitle>{t("personal.vaccineDetail.patient_subtitle", "Child or guardian details")}</CardSubtitle>
            </div>
          </div>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 text-sm font-body">
            <dt className="text-neutral-600">{t("personal.vaccineDetail.name_label", "Name")}</dt>
            <dd className="text-neutral-900 font-medium">{`${vacuna.infante.nombres} ${vacuna.infante.apellidos}`}</dd>
            <dt className="text-neutral-600">{t("personal.vaccineDetail.identity_label", "Identity number")}</dt>
            <dd className="text-neutral-900 font-mono">{vacuna.infante.numeroIdentidad ?? "—"}</dd>
            <dt className="text-neutral-600">{t("personal.vaccineDetail.birthdate_label", "Birth date")}</dt>
            <dd className="text-neutral-900 font-mono">{formatFecha(vacuna.infante.fechaNacimiento)}</dd>
          </dl>
        </Card>

        <Card>
          <div className="flex items-start gap-3 mb-4">
            <div className="h-10 w-10 rounded-md bg-tint-cyan flex items-center justify-center shrink-0">
              <Icon name="syringe" size={22} />
            </div>
            <div>
              <CardTitle>{t("personal.vaccineDetail.vaccine_title", "Vaccine")}</CardTitle>
              <CardSubtitle>{t("personal.vaccineDetail.vaccine_subtitle", "Record details")}</CardSubtitle>
            </div>
          </div>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 text-sm font-body">
            <dt className="text-neutral-600">{t("personal.vaccineDetail.type", "Type")}</dt>
            <dd className="text-neutral-900 font-medium">{vacuna.vacunaNombre}</dd>
            <dt className="text-neutral-600">{t("personal.vaccineDetail.dose", "Dose")}</dt>
            <dd className="text-neutral-900 font-mono">{t("personal.vaccineDetail.dose_value", "Dose {count}", { count: vacuna.numeroDosis })}</dd>
            <dt className="text-neutral-600">{t("personal.vaccineDetail.center", "Center")}</dt>
            <dd className="text-neutral-900">{vacuna.centroAplicacion?.nombre ?? "—"}</dd>
            <dt className="text-neutral-600">{t("personal.vaccineDetail.applied", "Applied")}</dt>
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
          <CardTitle>{t("personal.vaccineDetail.validation_history_title", "Validation history")}</CardTitle>
          {vacuna.validadoPor && (
            <div className="mt-4">
              <p className="text-[10px] font-mono uppercase tracking-widest text-secondary-600">
                {t("personal.vaccineDetail.verified_label", "Verified")}
              </p>
              <p className="text-sm font-body text-neutral-900 mt-1">
                {`${vacuna.validadoPor.nombres} ${vacuna.validadoPor.apellidos}`} · {formatFechaHora(vacuna.fechaValidacion)}
              </p>
            </div>
          )}
          {vacuna.estado === "rechazada" && vacuna.motivoRechazo && (
            <div className="mt-4">
              <p className="text-[10px] font-mono uppercase tracking-widest text-danger-600">
                {t("personal.vaccineDetail.rejected_label", "Rejected")}
              </p>
              <p className="text-sm font-body text-neutral-900 mt-1">
                {vacuna.validadoPor
                  ? `${vacuna.validadoPor.nombres} ${vacuna.validadoPor.apellidos}`
                  : "—"} · {formatFechaHora(vacuna.fechaValidacion)}
              </p>
              {vacuna.motivoRechazo && (
                <p className="mt-1 text-sm text-neutral-700 font-body">
                  {t("personal.vaccineDetail.reason", "Reason")}: {vacuna.motivoRechazo}
                </p>
              )}
            </div>
          )}
        </Card>
      )}

      <Card className="mt-4 md:mt-5">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>{t("personal.vaccineDetail.document_title", "Document")}</CardTitle>
            <CardSubtitle>{t("personal.vaccineDetail.document_subtitle", "Generate a PDF copy of the validated record.")}</CardSubtitle>
          </div>
          <Button variant="secondary" disabled title={t("personal.vaccineDetail.coming_soon", "Coming soon")}>
            {t("personal.vaccineDetail.download_pdf", "Download PDF")}
          </Button>
        </div>
      </Card>

      {canAct && (
        <div className="hidden md:block mt-5 card-surface p-5 border-l-4 border-l-primary-600">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-display font-semibold text-neutral-900">{t("personal.vaccineDetail.validate_section_title", "Validate this vaccine")}</p>
              <p className="text-sm text-neutral-700 font-body mt-0.5">
                {t("personal.vaccineDetail.validate_section_desc", "Confirm or reject the record. The decision is logged with your name and time.")}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="danger" onClick={() => setRejectOpen(true)}>
                {t("personal.vaccineDetail.reject", "Reject")}
              </Button>
              <Button onClick={() => setConfirmOpen(true)}>{t("personal.vaccineDetail.confirm", "Confirm")}</Button>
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
              {t("personal.vaccineDetail.reject", "Reject")}
            </Button>
            <Button
              fullWidth
              size="lg"
              onClick={() => setConfirmOpen(true)}
              className="flex-1"
            >
              {t("personal.vaccineDetail.confirm", "Confirm")}
            </Button>
          </div>
        </div>
      )}

      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={t("personal.vaccineDetail.confirm_dialog_title", "Confirm vaccine")}
        description={t("personal.vaccineDetail.confirm_dialog_desc", "The validation will be recorded with your name and the current date.")}
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmOpen(false)} disabled={verificar.isPending}>
              {t("personal.vaccineDetail.cancel", "Cancel")}
            </Button>
            <Button onClick={verificarForm.handleSubmit(onVerificar)} loading={verificar.isPending}>
              {t("personal.vaccineDetail.confirm_button", "Confirm verification")}
            </Button>
          </>
        }
      >
        <form onSubmit={verificarForm.handleSubmit(onVerificar)}>
          <Textarea
            label={t("personal.vaccineDetail.confirm_note", "Note (optional)")}
            placeholder={t("personal.vaccineDetail.confirm_placeholder", "E.g. Clear photographic evidence, visible batch.")}
            error={verificarForm.formState.errors.nota?.message}
            fullWidth
            {...verificarForm.register("nota")}
          />
        </form>
      </Dialog>

      <Dialog
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        title={t("personal.vaccineDetail.reject_dialog_title", "Reject vaccine")}
        description={t("personal.vaccineDetail.reject_dialog_desc", "Provide the reason. This message will be saved with the rejection.")}
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setRejectOpen(false)} disabled={rechazar.isPending}>
              {t("personal.vaccineDetail.cancel", "Cancel")}
            </Button>
            <Button variant="danger" onClick={rechazarForm.handleSubmit(onRechazar)} loading={rechazar.isPending}>
              {t("personal.vaccineDetail.reject", "Reject")}
            </Button>
          </>
        }
      >
        <form onSubmit={rechazarForm.handleSubmit(onRechazar)}>
          <Textarea
            label={t("personal.vaccineDetail.reject_reason", "Rejection reason")}
            placeholder={t("personal.vaccineDetail.reject_placeholder", "Min. 10 characters. e.g. The ID photo is not legible.")}
            error={rechazarForm.formState.errors.motivo?.message}
            hint={t("personal.vaccineDetail.reject_hint", "Describe what needs to be corrected before the record can be validated.")}
            fullWidth
            {...rechazarForm.register("motivo")}
          />
        </form>
      </Dialog>

      <Dialog
        open={Boolean(activePhoto)}
        onClose={() => setActivePhoto(null)}
        title={t("personal.vaccineDetail.evidence_title", "Evidence")}
        size="lg"
        footer={
          <Button variant="secondary" onClick={() => setActivePhoto(null)}>
            {t("personal.vaccineDetail.close", "Close")}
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
