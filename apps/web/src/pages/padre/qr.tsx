import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { Link } from "react-router-dom";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Skeleton, EmptyState, ErrorState } from "@/components/ui/feedback";
import { Card, CardSubtitle, CardTitle } from "@/components/ui/card";
import { useGenerarDelegacion, useHijos } from "@/hooks/use-padre";
import { formatFechaHora } from "@sncv/shared";

interface QrResult {
  id: string;
  qrPayload: string;
  expires_at: string;
  hijoId: string;
}

// Genera un codigo QR temporal para autorizar a otra persona a
// llevar al hijo al centro de salud (valido 24 horas o hasta que se use).
export function QrPage() {
  const { data: hijos, isLoading: hijosLoading, isError: hijosError, refetch: refetchHijos } = useHijos();
  const mutation = useGenerarDelegacion();
  const toast = useToast();
  const [hijoId, setHijoId] = useState<string>("");
  const [qr, setQr] = useState<QrResult | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [copied, setCopied] = useState(false);

  // Cada vez que llega un QR nuevo, lo dibuja en el canvas
  useEffect(() => {
    if (!qr || !canvasRef.current) return;
    QRCode.toCanvas(canvasRef.current, qr.qrPayload, {
      width: 280,
      margin: 1,
      color: { dark: "#1A1A1A", light: "#FFFFFF" },
    }).catch((err) => console.error(err));
  }, [qr]);

  const onGenerar = () => {
    if (!hijoId) {
      toast.error("Selecciona un hijo primero");
      return;
    }
    mutation.mutate(hijoId, {
      onSuccess: (data) => {
        setQr({
          id: data.id,
          qrPayload: data.qr_payload,
          expires_at: data.expires_at,
          hijoId,
        });
        toast.success("QR generado");
      },
      onError: () => toast.error("No pudimos generar el QR"),
    });
  };

  const hijoSeleccionado = hijos?.find((h) => h.id === hijoId);

  // Usa el share nativo del celular si esta disponible, y si no
  // copia el enlace al portapapeles como respaldo
  const onCompartir = async () => {
    if (!qr) return;
    const shareData = {
      title: "Delegación SNCV",
      text: `Código de delegación para ${hijoSeleccionado?.nombres ?? "el menor"}. Válido hasta ${formatFechaHora(qr.expires_at)}.`,
      url: qr.qrPayload,
    };
    if (typeof navigator !== "undefined" && "share" in navigator) {
      try {
        await navigator.share(shareData);
      } catch {
        await copyToClipboard(qr.qrPayload);
      }
    } else {
      await copyToClipboard(qr.qrPayload);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Enlace copiado al portapapeles");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("No se pudo copiar el enlace");
    }
  };

  return (
    <div>
      <div className="mb-3 md:hidden">
        <Link to="/hijos" className="text-sm text-primary-600 font-body font-medium hover:underline">
          ← Mis hijos
        </Link>
      </div>

      <header className="mb-4 md:mb-6">
        <h1 className="font-display text-2xl md:text-3xl font-semibold text-neutral-900 leading-tight">
          QR de delegación
        </h1>
        <p className="mt-1 text-sm text-neutral-600 font-body">
          Genera un código temporal para que otra persona lleve a tu hijo.
        </p>
      </header>

      {hijosLoading ? (
        <Skeleton className="h-12 w-full mb-3" />
      ) : hijosError ? (
        <ErrorState message="No pudimos cargar tus hijos." onRetry={refetchHijos} />
      ) : !hijos || hijos.length === 0 ? (
        <EmptyState
          title="Sin hijos registrados"
          description="No tenés hijos para los cuales generar un QR."
        />
      ) : (
        <Card className="mb-4">
          <CardTitle>1. Selecciona un hijo</CardTitle>
          <CardSubtitle>Elegí a quién va dirigido el código de delegación.</CardSubtitle>
          <div className="mt-3">
            <Select
              value={hijoId}
              onChange={(v) => {
                setHijoId(v);
                setQr(null);
              }}
              options={hijos.map((h) => ({
                value: h.id,
                label: `${h.nombres} ${h.apellidos} · ${h.numeroIdentidad ?? "—"}`,
              }))}
              placeholder="Selecciona un hijo"
              fullWidth
            />
          </div>
          <div className="mt-4">
            <Button
              onClick={onGenerar}
              loading={mutation.isPending}
              disabled={!hijoId}
              fullWidth
              size="lg"
            >
              2. Generar QR
            </Button>
          </div>
        </Card>
      )}

      {qr && (
        <Card className="border-l-4 border-l-primary-600">
          <CardTitle>Tu código de delegación</CardTitle>
          <CardSubtitle>
            Mostrá este código en el centro de salud. Válido por 24 horas o tras su primer uso.
          </CardSubtitle>

          <div className="mt-4 flex flex-col items-center">
            <div className="bg-white p-4 rounded-lg border border-neutral-300">
              <canvas ref={canvasRef} />
            </div>
            <p className="mt-3 text-[10px] font-mono text-neutral-500 break-all text-center max-w-xs">
              Este QR es una autorización temporal y no incluye los datos personales del menor.
            </p>
          </div>

          <div className="mt-4 pt-4 border-t border-neutral-200 grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={onCompartir}>
              {copied ? "Copiado ✓" : "Compartir"}
            </Button>
            <Button variant="ghost" onClick={() => setQr(null)}>
              Generar otro
            </Button>
          </div>

          <p className="mt-4 text-xs text-neutral-500 font-body text-center">
            Vence el {formatFechaHora(qr.expires_at)}
          </p>
        </Card>
      )}
    </div>
  );
}
