import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { EstadoVacuna } from "@sncv/shared";
import { ESTADOS_VACUNA_LABELS } from "@sncv/shared";

export type BadgeVariant = "neutral" | "primary" | "secondary" | "warning" | "danger" | "success";

// Colores exactos del Figma
const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: "bg-neutral-100 text-neutral-600 border-neutral-300",
  primary: "bg-tint-cyan text-primary-700 border-primary-200",
  secondary: "bg-tint-cyan text-primary-700 border-primary-200",
  warning: "bg-tint-amber text-accent-700 border-accent-200",
  danger: "bg-tint-red text-danger-600 border-danger-200",
  success: "bg-tint-green text-secondary-700 border-secondary-200",
};

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
  uppercase?: boolean;
}

export function Badge({ children, variant = "neutral", className, uppercase = true }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs font-mono font-medium tracking-wide",
        VARIANT_CLASSES[variant],
        uppercase && "uppercase",
        className,
      )}
    >
      {children}
    </span>
  );
}

export const ESTADO_BADGE_VARIANT: Record<EstadoVacuna, BadgeVariant> = {
  no_aplicada: "neutral",
  proxima: "secondary",
  pendiente_verificacion: "warning",
  aplicada: "success",
  rechazada: "danger",
};

export function EstadoVacunaBadge({ estado, className }: { estado: EstadoVacuna; className?: string }) {
  const ICON: Record<EstadoVacuna, string> = {
    no_aplicada: "•",
    proxima: "⏳",
    pendiente_verificacion: "⋯",
    aplicada: "✓",
    rechazada: "✕",
  };
  return (
    <Badge variant={ESTADO_BADGE_VARIANT[estado]} className={className}>
      <span aria-hidden className="text-xs leading-none">
        {ICON[estado]}
      </span>{" "}
      {ESTADOS_VACUNA_LABELS[estado]}
    </Badge>
  );
}
