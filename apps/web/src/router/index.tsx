import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import { ROLES } from "@sncv/shared";
import { AppShell } from "@/components/layout/app-shell";
import { AuthGuard, GuestGuard, RoleGuard, FASE_A_ROLES } from "./guards";
import { LoginPage } from "@/pages/auth/login";
import { RegisterPage } from "@/pages/auth/register";
import { VerifyOtpPage } from "@/pages/auth/verify-otp";
import { DashboardPage } from "@/pages/personal/dashboard";
import { VacunasPendientesPage } from "@/pages/personal/vacunas-pendientes";
import { VacunaDetailPage } from "@/pages/personal/vacuna-detail";
import { HistorialPage } from "@/pages/personal/historial";
import { UnauthorizedPage } from "@/pages/errors/unauthorized";
import { NotFoundPage } from "@/pages/errors/not-found";
import { HijosPage } from "@/pages/padre/hijos";
import { HijoDetailPage } from "@/pages/padre/hijo-detail";
import { AgendaPage } from "@/pages/padre/agenda";
import { QrPage } from "@/pages/padre/qr";
import { PerfilPage } from "@/pages/padre/perfil";
import { useAuth } from "@/hooks/use-auth";

const router = createBrowserRouter([
  {
    path: "/",
    element: <RootRedirect />,
  },
  {
    path: "/login",
    element: (
      <GuestGuard>
        <LoginPage />
      </GuestGuard>
    ),
  },
  {
    path: "/register",
    element: (
      <GuestGuard>
        <RegisterPage />
      </GuestGuard>
    ),
  },
  {
    path: "/verify-otp",
    element: (
      <GuestGuard>
        <VerifyOtpPage />
      </GuestGuard>
    ),
  },
  {
    path: "/unauthorized",
    element: <UnauthorizedPage />,
  },
  {
    path: "/",
    element: (
      <AuthGuard>
        <AppShell />
      </AuthGuard>
    ),
    children: [
      {
        path: "dashboard",
        element: (
          <RoleGuard roles={[ROLES.PERSONAL_VALIDACION]}>
            <DashboardPage />
          </RoleGuard>
        ),
      },
      {
        path: "vacunas",
        element: (
          <RoleGuard roles={[ROLES.PERSONAL_VALIDACION]}>
            <VacunasPendientesPage />
          </RoleGuard>
        ),
      },
      {
        path: "vacunas/:id",
        element: (
          <RoleGuard roles={[ROLES.PERSONAL_VALIDACION]}>
            <VacunaDetailPage />
          </RoleGuard>
        ),
      },
      {
        path: "historial",
        element: (
          <RoleGuard roles={[ROLES.PERSONAL_VALIDACION]}>
            <HistorialPage />
          </RoleGuard>
        ),
      },
      {
        path: "hijos",
        element: (
          <RoleGuard roles={[ROLES.PADRE_ENCARGADO]}>
            <HijosPage />
          </RoleGuard>
        ),
      },
      {
        path: "hijos/:id",
        element: (
          <RoleGuard roles={[ROLES.PADRE_ENCARGADO]}>
            <HijoDetailPage />
          </RoleGuard>
        ),
      },
      {
        path: "hijos/:id/agenda",
        element: (
          <RoleGuard roles={[ROLES.PADRE_ENCARGADO]}>
            <AgendaPage />
          </RoleGuard>
        ),
      },
      {
        path: "qr",
        element: (
          <RoleGuard roles={[ROLES.PADRE_ENCARGADO]}>
            <QrPage />
          </RoleGuard>
        ),
      },
      {
        path: "perfil",
        element: (
          <RoleGuard roles={[ROLES.PADRE_ENCARGADO]}>
            <PerfilPage />
          </RoleGuard>
        ),
      },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);

function RootRedirect() {
  const { user, status } = useAuth();
  if (status === "loading" || status === "idle") {
    return null;
  }
  if (status === "guest" || !user) {
    return <Navigate to="/login" replace />;
  }
  if (user.rol === ROLES.PADRE_ENCARGADO) {
    return <Navigate to="/hijos" replace />;
  }
  if (user.rol === ROLES.PERSONAL_SALUD) {
    return <Navigate to="/dashboard" replace />;
  }
  if (user.rol === ROLES.PERSONAL_VALIDACION) {
    return <Navigate to="/dashboard" replace />;
  }
  return <Navigate to="/unauthorized" replace />;
}

export function AppRouter() {
  return <RouterProvider router={router} />;
}
