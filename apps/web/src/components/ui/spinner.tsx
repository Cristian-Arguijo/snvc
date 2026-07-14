import { cn } from "@/lib/cn";

export function Spinner({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent",
        className,
      )}
      role="status"
      aria-label="Cargando"
    />
  );
}
