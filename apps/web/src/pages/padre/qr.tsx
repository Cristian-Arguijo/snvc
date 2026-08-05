import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { Link } from "react-router-dom";
import { useTranslation } from "@/i18n/i18n";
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
  const { t } = useTranslation();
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
      toast.error(t("parent.qr.select_child_error", "Select a child first"));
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
        toast.success(t("parent.qr.generated_success", "QR generated"));
      },
      onError: () => toast.error(t("parent.qr.generate_error", "We couldn't generate the QR")),
    });
  };

  const hijoSeleccionado = hijos?.find((h) => h.id === hijoId);

  const copyToClipboard = async () => {
    if (!qr) return;
    try {
      await navigator.clipboard.writeText(qr.qrPayload);
      setCopied(true);
      toast.success(t("parent.qr.copied", "Copied ✓"));
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(t("parent.qr.copy_error", "Could not copy the code"));
    }
  };

  const descargarPdf = () => {
    if (!qr || !canvasRef.current) return;
    try {
      const downloadFilename = t("parent.qr.download_filename", "delegation-qr.pdf");
      const pdf = createQrPdf(
        canvasRef.current,
        hijoSeleccionado?.nombres ?? t("parent.qr.minor_fallback", "Minor"),
        qr.expires_at,
        t("parent.qr.pdf_title", "Temporary vaccination authorization"),
        t("parent.qr.pdf_minor_label", "Child:"),
        t("parent.qr.pdf_expires_label", "Expires:"),
      );
      const normalizedPdf = pdf.buffer.slice(pdf.byteOffset, pdf.byteOffset + pdf.byteLength) as ArrayBuffer;
      const url = URL.createObjectURL(new Blob([normalizedPdf], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = downloadFilename;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error(t("parent.qr.pdf_error", "Could not create the PDF"));
    }
  };

  return (
    <div>
      <div className="mb-3 md:hidden">
        <Link to="/hijos" className="text-sm text-primary-600 font-body font-medium hover:underline">
          ← {t("common.back", "Back")} {t("parent.title_my_children", "My children")}
        </Link>
      </div>

      <header className="mb-4 md:mb-6">
        <h1 className="font-display text-2xl md:text-3xl font-semibold text-neutral-900 leading-tight">
          {t("parent.qr.title", "Delegation QR")}
        </h1>
        <p className="mt-1 text-sm text-neutral-600 font-body">
          {t("parent.qr.description", "Generate a temporary code so someone else can take your child.")}
        </p>
      </header>

      {hijosLoading ? (
        <Skeleton className="h-12 w-full mb-3" />
      ) : hijosError ? (
        <ErrorState message={t("parent.errors.load_children", "We couldn't load your children.")} onRetry={refetchHijos} />
      ) : !hijos || hijos.length === 0 ? (
        <EmptyState
          title={t("parent.no_children_title", "No registered children")}
          description={t("parent.no_children_description", "You don't have registered children in this center.")}
        />
      ) : (
        <Card className="mb-4">
          <CardTitle>{t("parent.qr.step_select_child_title", "1. Select a child")}</CardTitle>
          <CardSubtitle>{t("parent.qr.step_select_child_subtitle", "Choose who the delegation code is for.")}</CardSubtitle>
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
              placeholder={t("parent.qr.select_child_placeholder", "Select a child")}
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
              {t("parent.qr.generate_qr", "2. Generate QR")}
            </Button>
          </div>
        </Card>
      )}

      {qr && (
        <Card className="border-l-4 border-l-primary-600">
          <CardTitle>{t("parent.qr.generated_title", "Your delegation code")}</CardTitle>
          <CardSubtitle>
            {t("parent.qr.generated_subtitle", "Show this code at the health center. It is valid for 24 hours or after first use.")}
          </CardSubtitle>

          <div className="mt-4 flex flex-col items-center">
            <div className="bg-white p-4 rounded-lg border border-neutral-300">
              <canvas ref={canvasRef} />
            </div>
            <p className="mt-3 text-[10px] font-mono text-neutral-500 break-all text-center max-w-xs">
              {t("parent.qr.note", "This QR is a temporary authorization and does not include the child's personal data.")}
            </p>
          </div>

          <div className="mt-4 pt-4 border-t border-neutral-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Button variant="secondary" onClick={descargarPdf}>
              {t("parent.qr.download_pdf", "Download PDF")}
            </Button>
            <Button variant="secondary" onClick={copyToClipboard}>
              {copied ? t("parent.qr.copied", "Copied ✓") : t("parent.qr.copy_code", "Copy code")}
            </Button>
            <Button variant="ghost" onClick={() => setQr(null)}>
              {t("parent.qr.generate_another", "Generate another")}
            </Button>
          </div>

          <p className="mt-4 text-xs text-neutral-500 font-body text-center">
            {t("parent.qr.expires_on", "Expires on {date}", { date: formatFechaHora(qr.expires_at) })}
          </p>
        </Card>
      )}
    </div>
  );
}

function createQrPdf(
  canvas: HTMLCanvasElement,
  nombreMenor: string,
  expiresAt: string,
  pdfTitle: string,
  minorLabel: string,
  expiresLabel: string,
): Uint8Array {
  const jpegBytes = base64ToBytes(canvas.toDataURL("image/jpeg", 0.95).split(",")[1] ?? "");
  const safeName = escapePdfText(nombreMenor || "Minor").replace(/[^\x20-\x7E]/g, "");
  const safeTitle = escapePdfText(pdfTitle);
  const safeMinorLabel = escapePdfText(minorLabel);
  const safeExpiresLabel = escapePdfText(expiresLabel);
  const stream = `BT /F1 20 Tf 72 760 Td (${safeTitle}) Tj ET\nBT /F1 12 Tf 72 735 Td (${safeMinorLabel} ${safeName}) Tj ET\nBT /F1 10 Tf 72 90 Td (${safeExpiresLabel} ${formatFechaHora(expiresAt)}) Tj ET\nq 220 0 0 220 187 465 cm /Im1 Do Q\n`;
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let length = 0;
  const addChunk = (chunk: Uint8Array) => {
    chunks.push(chunk);
    length += chunk.length;
  };
  const addObject = (id: number, content: Uint8Array | string) => {
    offsets[id] = length;
    addChunk(encoder.encode(`${id} 0 obj\n`));
    addChunk(typeof content === "string" ? encoder.encode(content) : content);
    addChunk(encoder.encode("\nendobj\n"));
  };

  addChunk(encoder.encode("%PDF-1.4\n"));
  addObject(1, "<< /Type /Catalog /Pages 2 0 R >>");
  addObject(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  addObject(3, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> /XObject << /Im1 5 0 R >> >> /Contents 6 0 R >>");
  addObject(4, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const image = concatBytes([
    encoder.encode(`<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`),
    jpegBytes,
    encoder.encode("\nendstream"),
  ]);
  addObject(5, image);
  const content = encoder.encode(stream);
  addObject(6, `<< /Length ${content.length} >>\nstream\n${stream}endstream`);
  const xrefOffset = length;
  let xref = "xref\n0 7\n0000000000 65535 f \n";
  for (let id = 1; id <= 6; id += 1) xref += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
  addChunk(encoder.encode(`${xref}trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`));
  return concatBytes(chunks);
}

function escapePdfText(text: string): string {
  return text.replace(/[()\\]/g, "\\$&");
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = window.atob(base64);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function concatBytes(chunks: Uint8Array[]): Uint8Array {
  const output = new Uint8Array(chunks.reduce((total, chunk) => total + chunk.length, 0));
  let offset = 0;
  chunks.forEach((chunk) => {
    output.set(chunk, offset);
    offset += chunk.length;
  });
  return output;
}
