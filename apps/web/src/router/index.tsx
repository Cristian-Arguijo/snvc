import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import { ROLES } from "@sncv/shared";
import { AppShell } from "@/components/layout/app-shell";
import { AuthGuard, GuestGuard, RoleGuard } from "./guards";
import { LoginPage } from "@/pages/auth/login";
import { RegisterPage } from "@/pages/auth/register";
import { VerifyOtpPage } from "@/pages/auth/verify-otp";
import { ForgotPasswordPage } from "@/pages/auth/forgot-password";
import { DashboardPage } from "@/pages/personal/dashboard";
import { VacunasPendientesPage } from "@/pages/personal/vacunas-pendientes";
import { VacunaDetailPage } from "@/pages/personal/vacuna-detail";
import { RegistrarVacunaPage } from "@/pages/personal/registrar-vacuna";
import { HistorialPage } from "@/pages/personal/historial";
import { DelegacionesPage } from "@/pages/personal/delegaciones";
import { UnauthorizedPage } from "@/pages/errors/unauthorized";
import { NotFoundPage } from "@/pages/errors/not-found";
import { HijosPage } from "@/pages/padre/hijos";
import { HijoDetailPage } from "@/pages/padre/hijo-detail";
import { AgendaPage } from "@/pages/padre/agenda";
import { QrPage } from "@/pages/padre/qr";
import { PerfilPage } from "@/pages/padre/perfil";
import { AdminDashboardPage } from "@/pages/admin/dashboard";
import { AdminPersonalPage } from "@/pages/admin/personal";
import { AdminCrearPersonalPage } from "@/pages/admin/crear-personal";
import { useAuth } from "@/hooks/use-auth";

const PERSONAL_ROLES = [ROLES.PERSONAL_SALUD] as const;
const ADMIN_ROLES = [ROLES.ADMINISTRADOR] as const;
const PADRE_ROLES = [ROLES.PADRE_ENCARGADO] as const;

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
    path: "/recuperar-password",
    element: (
      <GuestGuard>
        <ForgotPasswordPage />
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
          <RoleGuard roles={[...PERSONAL_ROLES]}>
            <DashboardPage />
          </RoleGuard>
        ),
      },
      {
        path: "vacunas",
        element: (
          <RoleGuard roles={[...PERSONAL_ROLES]}>
            <VacunasPendientesPage />
          </RoleGuard>
        ),
      },
      {
        path: "vacunas/registrar",
        element: (
          <RoleGuard roles={[...PERSONAL_ROLES]}>
            <RegistrarVacunaPage />
          </RoleGuard>
        ),
      },
      {
        path: "vacunas/:id",
        element: (
          <RoleGuard roles={[...PERSONAL_ROLES]}>
            <VacunaDetailPage />
          </RoleGuard>
        ),
      },
      {
        path: "historial",
        element: (
          <RoleGuard roles={[...PERSONAL_ROLES]}>
            <HistorialPage />
          </RoleGuard>
        ),
      },
      {
        path: "delegaciones",
        element: (
          <RoleGuard roles={[...PERSONAL_ROLES]}>
            <DelegacionesPage />
          </RoleGuard>
        ),
      },
      {
        path: "admin/dashboard",
        element: (
          <RoleGuard roles={[...ADMIN_ROLES]}>
            <AdminDashboardPage />
          </RoleGuard>
        ),
      },
      {
        path: "admin/personal",
        element: (
          <RoleGuard roles={[...ADMIN_ROLES]}>
            <AdminPersonalPage />
          </RoleGuard>
        ),
      },
      {
        path: "admin/personal/nuevo",
        element: (
          <RoleGuard roles={[...ADMIN_ROLES]}>
            <AdminCrearPersonalPage />
          </RoleGuard>
        ),
      },
      {
        path: "hijos",
        element: (
          <RoleGuard roles={[...PADRE_ROLES]}>
            <HijosPage />
          </RoleGuard>
        ),
      },
      {
        path: "hijos/:id",
        element: (
          <RoleGuard roles={[...PADRE_ROLES]}>
            <HijoDetailPage />
          </RoleGuard>
        ),
      },
      {
        path: "hijos/:id/agenda",
        element: (
          <RoleGuard roles={[...PADRE_ROLES]}>
            <AgendaPage />
          </RoleGuard>
        ),
      },
      {
        path: "qr",
        element: (
          <RoleGuard roles={[...PADRE_ROLES]}>
            <QrPage />
          </RoleGuard>
        ),
      },
      {
        path: "perfil",
        element: (
          <RoleGuard roles={[...PADRE_ROLES]}>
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
  if (user.rol === ROLES.ADMINISTRADOR) {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return <Navigate to="/unauthorized" replace />;
}

export function AppRouter() {
  return <RouterProvider router={router} />;
}
