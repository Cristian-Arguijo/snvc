import { ESTADO_ESQUEMA_LABELS, type EstadoEsquema } from "@sncv/shared";
import { cn } from "@/lib/cn";

const ESTADO_TONE: Record<EstadoEsquema, { bg: string; text: string; icon: string }> = {
  al_dia: { bg: "bg-tint-green", text: "text-secondary-700", icon: "✓" },
  pendiente: { bg: "bg-tint-amber", text: "text-accent-700", icon: "⋯" },
  atrasado: { bg: "bg-tint-red", text: "text-danger-600", icon: "!" },
};

export function EstadoEsquemaBadge({ estado }: { estado: EstadoEsquema }) {
  const tone = ESTADO_TONE[estado];
  return (
    <span
      className={cn(
        "shrink-0 self-start inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-mono font-semibold",
        tone.bg,
        tone.text,
      )}
    >
      <span aria-hidden className="text-sm leading-none">
        {tone.icon}
      </span>
      <span>{ESTADO_ESQUEMA_LABELS[estado]}</span>
    </span>
  );
}
