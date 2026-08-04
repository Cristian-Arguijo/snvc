import { type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { ROLES, type Rol } from "@sncv/shared";
import { useAuth } from "@/hooks/use-auth";
import { Spinner } from "@/components/ui/spinner";

interface GuardProps {
  children: ReactNode;
}

export function GuestGuard({ children }: GuardProps) {
  const { status } = useAuth();
  const location = useLocation();
  if (status === "loading" || status === "idle") {
    return (
      <div className="h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }
  if (status === "authed") {
    const redirectTo = (location.state as { from?: string } | null)?.from ?? "/dashboard";
    return <Navigate to={redirectTo} replace />;
  }
  return <>{children}</>;
}

export function AuthGuard({ children }: GuardProps) {
  const { status } = useAuth();
  const location = useLocation();
  if (status === "loading" || status === "idle") {
    return (
      <div className="h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }
  if (status === "guest") {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  return <>{children}</>;
}

interface RoleGuardProps {
  roles: Rol[];
  children: ReactNode;
}

export function RoleGuard({ roles, children }: RoleGuardProps) {
  const { user, status } = useAuth();
  if (status === "loading" || status === "idle") {
    return (
      <div className="h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (!roles.includes(user.rol)) {
    return <Navigate to="/unauthorized" replace />;
  }
  return <>{children}</>;
}

// Para Fase A: el personal de salud es el único rol con rutas internas
export const FASE_A_ROLES = [ROLES.PERSONAL_VALIDACION, ROLES.PERSONAL_SALUD] as const;
