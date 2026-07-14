import { QueryClient } from "@tanstack/react-query";
import { getApiErrorMessage } from "@/api/client";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
      throwOnError: false,
    },
    mutations: {
      retry: 0,
    },
  },
});

export type ToastFn = (toast: { type: "error" | "success"; message: string }) => void;

let toastSink: ToastFn | null = null;

export function bindToastSink(fn: ToastFn | null): void {
  toastSink = fn;
}

export function notifyError(err: unknown, fallback?: string): void {
  toastSink?.({ type: "error", message: getApiErrorMessage(err, fallback) });
}

export function notifySuccess(message: string): void {
  toastSink?.({ type: "success", message });
}
