import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function BottomSheet({ open, onClose, title, children, footer, className }: BottomSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label={title}>
      <div
        className="absolute inset-0 bg-neutral-900/50 transition-opacity"
        onClick={onClose}
        aria-hidden
      />
      <div
        ref={sheetRef}
        className={cn(
          "absolute inset-x-0 bottom-0 max-h-[85vh] bg-white rounded-t-2xl shadow-2xl flex flex-col",
          "animate-in slide-in-from-bottom",
          className,
        )}
      >
        <div className="flex justify-center pt-2 pb-1">
          <span aria-hidden className="block h-1 w-10 rounded-full bg-neutral-300" />
        </div>
        <div className="flex items-center justify-between px-5 py-3 border-b border-neutral-200">
          <h2 className="text-base font-display font-semibold text-neutral-900">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="h-10 w-10 inline-flex items-center justify-center rounded-full hover:bg-neutral-100 text-neutral-600 text-lg"
          >
            ×
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && (
          <div className="border-t border-neutral-200 px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] bg-neutral-50">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
