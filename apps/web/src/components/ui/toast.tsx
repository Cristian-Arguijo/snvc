import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { bindToastSink } from "@/store/query-client";

export type ToastType = "success" | "error" | "info";

interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContextValue {
  show: (toast: { type?: ToastType; message: string }) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const TYPE_CLASSES: Record<ToastType, string> = {
  success: "border-l-4 border-l-secondary-500 bg-white",
  error: "border-l-4 border-l-danger-500 bg-white",
  info: "border-l-4 border-l-primary-600 bg-white",
};

const ICON: Record<ToastType, string> = {
  success: "✓",
  error: "!",
  info: "i",
};

const AUTO_DISMISS_MS = 4500;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const idCounter = useRef(0);

  const dismiss = useCallback((id: string) => {
    setItems((curr) => curr.filter((t) => t.id !== id));
  }, []);

  const show = useCallback<ToastContextValue["show"]>((toast) => {
    idCounter.current += 1;
    const id = `toast_${idCounter.current}`;
    const next: ToastItem = { id, type: toast.type ?? "info", message: toast.message };
    setItems((curr) => [...curr, next]);
    window.setTimeout(() => dismiss(id), AUTO_DISMISS_MS);
  }, [dismiss]);

  const value = useMemo<ToastContextValue>(
    () => ({
      show,
      success: (m) => show({ type: "success", message: m }),
      error: (m) => show({ type: "error", message: m }),
      info: (m) => show({ type: "info", message: m }),
    }),
    [show],
  );

  useEffect(() => {
    bindToastSink((t) => show({ type: t.type, message: t.message }));
    return () => bindToastSink(null);
  }, [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 w-80 pointer-events-none">
        {items.map((t) => (
          <div
            key={t.id}
            role="status"
            className={cn(
              "pointer-events-auto card-surface shadow-default flex items-start gap-3 p-3 animate-in fade-in",
              TYPE_CLASSES[t.type],
            )}
          >
            <span
              className={cn(
                "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-display font-semibold",
                t.type === "success" && "bg-secondary-500 text-white",
                t.type === "error" && "bg-danger-500 text-white",
                t.type === "info" && "bg-primary-600 text-white",
              )}
              aria-hidden
            >
              {ICON[t.type]}
            </span>
            <p className="text-sm font-body text-neutral-900 flex-1">{t.message}</p>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              className="text-neutral-500 hover:text-neutral-900 text-sm font-body"
              aria-label="Cerrar notificación"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast debe usarse dentro de <ToastProvider>");
  return ctx;
}
