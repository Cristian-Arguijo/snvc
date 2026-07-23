import axios, { type AxiosError, type AxiosRequestConfig } from "axios";
import type { AuthSession } from "@sncv/shared";

const BASE_URL = import.meta.env.VITE_API_BASE_URL as string;

let memoryToken: string | null = null;
let onUnauthorized: (() => void) | null = null;
let refreshHandler: (() => Promise<AuthSession | null>) | null = null;

let activeCentroId: string | null = null;

export function setActiveCentroId(id: string | null): void {
  activeCentroId = id;
}

export function setMemoryToken(token: string | null): void {
  memoryToken = token;
}

export function getMemoryToken(): string | null {
  return memoryToken;
}

export function setAuthEventHandlers(handlers: {
  onUnauthorized: () => void;
  refresh: () => Promise<AuthSession | null>;
}): void {
  onUnauthorized = handlers.onUnauthorized;
  refreshHandler = handlers.refresh;
}

export const apiClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  if (memoryToken) {
    config.headers.set("Authorization", `Bearer ${memoryToken}`);
  }
  return config;
});

let isRefreshing = false;
let pendingQueue: Array<(token: string | null) => void> = [];

function flushPending(token: string | null): void {
  pendingQueue.forEach((cb) => cb(token));
  pendingQueue = [];
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as AxiosRequestConfig & { _retry?: boolean };
    const status = error.response?.status;

    if (status === 401 && original && !original._retry && original.url !== "/auth/refresh" && original.url !== "/auth/login") {
      original._retry = true;

      if (!refreshHandler) {
        onUnauthorized?.();
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingQueue.push((token) => {
            if (token) {
              original.headers = { ...(original.headers ?? {}), Authorization: `Bearer ${token}` };
              resolve(apiClient(original));
            } else {
              reject(error);
            }
          });
        });
      }

      isRefreshing = true;
      try {
        const session = await refreshHandler();
        if (session) {
          flushPending(session.token);
          original.headers = { ...(original.headers ?? {}), Authorization: `Bearer ${session.token}` };
          return apiClient(original);
        }
        flushPending(null);
        onUnauthorized?.();
        return Promise.reject(error);
      } catch {
        flushPending(null);
        onUnauthorized?.();
        return Promise.reject(error);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

apiClient.interceptors.request.use((config) => {
  if (memoryToken) {
    config.headers.set("Authorization", `Bearer ${memoryToken}`);
  }
  if (activeCentroId) {
    config.headers.set("X-Centro-Id", activeCentroId);
  }
  return config;
});

export interface ApiErrorShape {
  code: string;
  message: string;
  details?: unknown;
}

export function getApiErrorMessage(err: unknown, fallback = "Algo salió mal"): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { error?: ApiErrorShape } | undefined;
    if (data?.error?.message) return data.error.message;
    if (err.message) return err.message;
  }
  if (err instanceof Error) return err.message;
  return fallback;
}
