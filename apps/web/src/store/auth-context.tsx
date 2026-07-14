import { createContext, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { AuthSession, User } from "@sncv/shared";
import { fetchMe, refreshRequest } from "@/api/auth";
import { setAuthEventHandlers, setMemoryToken } from "@/api/client";

export type AuthStatus = "idle" | "loading" | "authed" | "guest";

export interface AuthContextValue {
  user: User | null;
  token: string | null;
  status: AuthStatus;
  login: (session: AuthSession) => void;
  logout: () => void;
  setSession: (session: AuthSession | null) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [status, setStatus] = useState<AuthStatus>("idle");
  const userRef = useRef<User | null>(null);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const setSession = useCallback((session: AuthSession | null) => {
    if (session) {
      setMemoryToken(session.token);
      setToken(session.token);
      setUser(session.user);
      setStatus("authed");
    } else {
      setMemoryToken(null);
      setToken(null);
      setUser(null);
      setStatus("guest");
    }
  }, []);

  const logout = useCallback(() => {
    setMemoryToken(null);
    setToken(null);
    setUser(null);
    setStatus("guest");
  }, []);

  const handleRefresh = useCallback(async (): Promise<AuthSession | null> => {
    try {
      const { token: newToken, expiresAt } = await refreshRequest();
      const currentUser = userRef.current;
      if (!currentUser) {
        setMemoryToken(null);
        setStatus("guest");
        return null;
      }
      setMemoryToken(newToken);
      setToken(newToken);
      const session: AuthSession = { user: currentUser, token: newToken, expiresAt };
      return session;
    } catch {
      setMemoryToken(null);
      setToken(null);
      setUser(null);
      setStatus("guest");
      return null;
    }
  }, []);

  useEffect(() => {
    setAuthEventHandlers({
      onUnauthorized: () => {
        setMemoryToken(null);
        setToken(null);
        setUser(null);
        setStatus("guest");
      },
      refresh: handleRefresh,
    });
  }, [handleRefresh]);

  useEffect(() => {
    let cancelled = false;
    async function bootstrap() {
      setStatus("loading");
      try {
        const refreshed = await refreshRequest();
        if (cancelled) return;
        setMemoryToken(refreshed.token);
        setToken(refreshed.token);
        const me = await fetchMe();
        if (cancelled) return;
        setUser(me);
        setStatus("authed");
      } catch {
        if (cancelled) return;
        setStatus("guest");
      }
    }
    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, token, status, login: setSession, logout, setSession }),
    [user, token, status, setSession, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
