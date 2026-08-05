import { useEffect, useRef, useState } from "react";
import { formatFechaHora } from "@sncv/shared";
import { getApiErrorMessage } from "@/api/client";
import type { DelegacionVerificada } from "@/api/delegaciones";
import { useTranslation } from "@/i18n/i18n";
import { useVerificarDelegacion } from "@/hooks/use-delegaciones";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardSubtitle, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";

interface BarcodeDetectorResult {
  rawValue: string;
}

interface BarcodeDetectorInstance {
  detect(source: HTMLVideoElement): Promise<BarcodeDetectorResult[]>;
}

type BarcodeDetectorConstructor = new (options?: { formats?: string[] }) => BarcodeDetectorInstance;

export function DelegacionesPage() {
  const { t } = useTranslation();
  const [codigo, setCodigo] = useState("");
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<DelegacionVerificada | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanTimerRef = useRef<number | null>(null);
  const verifyingRef = useRef(false);
  const mutation = useVerificarDelegacion();
  const toast = useToast();
  const detector = (window as unknown as { BarcodeDetector?: BarcodeDetectorConstructor }).BarcodeDetector;

  const detenerCamara = () => {
    if (scanTimerRef.current !== null) window.clearInterval(scanTimerRef.current);
    scanTimerRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraActive(false);
  };

  useEffect(() => () => detenerCamara(), []);

  const verificar = (payload = codigo) => {
    const normalized = payload.trim();
    if (!normalized) {
      toast.error(t("personal.delegations.paste_or_scan", "Pega o escanea un código QR primero"));
      return;
    }
    mutation.mutate(normalized, {
      onSuccess: (delegacion) => {
        setResultado(delegacion);
        setCodigo(normalized);
        detenerCamara();
        toast.success(t("personal.delegations.validation_success", "Delegación válida. El código ya fue utilizado."));
      },
      onError: (error) => {
        verifyingRef.current = false;
        detenerCamara();
        toast.error(getApiErrorMessage(error, t("personal.delegations.validation_error", "No pudimos validar el código")));
      },
    });
  };

  const iniciarCamara = async () => {
    if (!detector) {
      setCameraError(t("personal.delegations.camera_not_supported", "Este dispositivo o navegador no permite escanear QR con cámara. Usa el campo de prueba."));
      return;
    }
    try {
      setCameraError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      if (!videoRef.current) return;
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      setCameraActive(true);
      const barcodeDetector = new detector({ formats: ["qr_code"] });
      scanTimerRef.current = window.setInterval(async () => {
        if (verifyingRef.current || !videoRef.current || videoRef.current.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
        try {
          const codes = await barcodeDetector.detect(videoRef.current);
          if (codes[0]?.rawValue) {
            verifyingRef.current = true;
            if (scanTimerRef.current !== null) window.clearInterval(scanTimerRef.current);
            scanTimerRef.current = null;
            verificar(codes[0].rawValue);
          }
        } catch {
          // La cámara puede entregar un cuadro incompleto; el siguiente intento continúa el escaneo.
        }
      }, 500);
    } catch {
      setCameraError(t("personal.delegations.camera_access_error", "No fue posible acceder a la cámara. Revisa los permisos del navegador."));
      detenerCamara();
    }
  };

  return (
    <div>
      <PageHeader
        title={t("personal.delegations.title", "Escanear delegación QR")}
        description={t("personal.delegations.description", "Verifica que la persona está autorizada para acompañar al menor a vacunación.")}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5">
        <Card>
          <CardTitle>{t("personal.delegations.scanner_title", "Escáner")}</CardTitle>
          <CardSubtitle>{t("personal.delegations.scanner_subtitle", "Usa la cámara del dispositivo para leer el código QR.")}</CardSubtitle>
          <div className="mt-4 aspect-square max-w-md mx-auto rounded-md overflow-hidden bg-neutral-100 border-2 border-dashed border-neutral-300 flex items-center justify-center">
            {cameraActive ? (
              <video ref={videoRef} muted playsInline className="w-full h-full object-cover" />
            ) : (
              <p className="px-6 text-center text-sm text-neutral-600 font-body">{t("personal.delegations.camera_off", "La cámara está apagada.")}</p>
            )}
          </div>
          {cameraError && <p className="mt-3 text-sm text-danger-600 font-body">{cameraError}</p>}
          <div className="mt-4">
            {cameraActive ? (
              <Button fullWidth variant="secondary" onClick={detenerCamara}>{t("personal.delegations.stop_camera", "Detener cámara")}</Button>
            ) : (
              <Button fullWidth onClick={() => void iniciarCamara()}>{t("personal.delegations.open_camera", "Abrir cámara y escanear")}</Button>
            )}
          </div>
        </Card>

        <div className="space-y-4 md:space-y-5">
          <Card>
            <CardTitle>{t("personal.delegations.manual_title", "Prueba manual")}</CardTitle>
            <CardSubtitle>{t("personal.delegations.manual_subtitle", "Pegué aquí el texto copiado desde la página de QR.")}</CardSubtitle>
            <div className="mt-4">
              <Textarea
                label={t("personal.delegations.code_label", "Código de delegación")}
                value={codigo}
                onChange={(event) => setCodigo(event.target.value)}
                placeholder={t("personal.delegations.code_placeholder", "SNCV-DELEGACION:v1:...")}
                fullWidth
              />
            </div>
            <div className="mt-4">
              <Button fullWidth loading={mutation.isPending} onClick={() => verificar()}>
                {t("personal.delegations.validate_code", "Validar código")}
              </Button>
            </div>
          </Card>

          {resultado && (
            <Card className="border-l-4 border-l-success-500">
              <CardTitle>Delegación verificada</CardTitle>
              <CardSubtitle>La autorización fue consumida correctamente.</CardSubtitle>
              <dl className="mt-4 grid grid-cols-2 gap-y-3 text-sm font-body">
                <dt className="text-neutral-600">{t("personal.delegations.minor", "Menor")}</dt>
                <dd className="text-neutral-900 font-medium">{resultado.infante.nombres} {resultado.infante.apellidos}</dd>
                <dt className="text-neutral-600">{t("personal.delegations.identity", "Identidad")}</dt>
                <dd className="text-neutral-900 font-mono">{resultado.infante.numeroIdentidad ?? "—"}</dd>
                <dt className="text-neutral-600">{t("personal.delegations.tutor", "Tutor")}</dt>
                <dd className="text-neutral-900">{resultado.tutor}</dd>
                <dt className="text-neutral-600">{t("personal.delegations.expires", "Vencimiento")}</dt>
                <dd className="text-neutral-900">{formatFechaHora(resultado.expiresAt)}</dd>
              </dl>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
