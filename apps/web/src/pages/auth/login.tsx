import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Logo } from "@/components/ui/logo";
import { LoginMethodButton } from "@/components/ui/login-method-button";
import { LoginTopBar } from "@/components/layout/login-top-bar";
import { LoginFormShell } from "@/components/layout/login-form-shell";
import { QrScanner } from "@/components/auth/qr-scanner";
import { LoginIdForm } from "@/components/auth/login-id-form";
import { LoginCodeForm } from "@/components/auth/login-code-form";
import { ROLES, type AuthSession } from "@sncv/shared";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/components/ui/toast";

// El login tiene 3 formas de entrar: escaneando un QR, con numero
// de identidad (padres) o con codigo de empleado (personal/admin).
type LoginMethod = "identidad" | "qr" | "empleado";

// Pantalla de inicio de sesion. Primero se elige el metodo de acceso
// y recien ahi se muestra el formulario correspondiente.
export function LoginPage() {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [activeMethod, setActiveMethod] = useState<LoginMethod | null>(null);

  // Guarda la sesion y redirige segun el rol del usuario que entro
  const onLoginSuccess = async (session: AuthSession) => {
    await setSession(session);
    toast.success("Sesión iniciada");
    const defaultRedirect = session.user.rol === ROLES.PADRE_ENCARGADO ? "/hijos" 
    : session.user.rol === ROLES.ADMINISTRADOR ? "/admin/dashboard" 
    : "/dashboard";
    const from = (location.state as { from?: string } | null)?.from ?? defaultRedirect;
    navigate(from, { replace: true });
  };

  const handleBack = () => setActiveMethod(null);
  const toggle = (m: LoginMethod) => setActiveMethod((curr) => (curr === m ? null : m));
  const switchTo = (m: LoginMethod) => setActiveMethod(m);

  if (activeMethod) {
    return (
      <LoginFormShell onBack={handleBack}>
        {activeMethod === "qr" && (
          <QrScanner onCancel={handleBack} onUseId={() => switchTo("identidad")} />
        )}
        {activeMethod === "identidad" && (
          <LoginIdForm onSuccess={onLoginSuccess} onForgotPassword={() => navigate("/recuperar-password")} />
        )}
        {activeMethod === "empleado" && (
          <LoginCodeForm onSuccess={onLoginSuccess} onForgotPassword={() => navigate("/recuperar-password")} />
        )}
      </LoginFormShell>
    );
  }

  return (
    <div className="min-h-screen flex bg-white">
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-primary-500 text-white p-12 relative overflow-hidden">
        <div className="relative z-10">
          <Logo width={140} />
        </div>
        <div className="flex-1 flex items-center justify-center relative z-10">
          <img
            src="/images/illustration-login.png"
            alt="Personal de salud aplicando una vacuna a un menor en presencia de su madre"
            className="max-w-md w-full h-auto"
          />
        </div>
        <p className="text-xs font-mono text-primary-100 relative z-10">v0.1.0</p>
      </div>

      <div className="flex-1 flex flex-col bg-white min-h-screen">
        <LoginTopBar />

        <div className="flex-1 flex items-start md:items-center justify-center px-6 py-8 md:px-12">
          <div className="w-full max-w-sm md:max-w-md flex flex-col items-center">
            <div className="mb-6">
              <Logo width={140} />
            </div>

            <p className="text-base font-body font-thin text-neutral-900 mb-2 text-center">
              Sistema Nacional de Control de Vacunas
            </p>
            <h1 className="text-xl md:text-2xl font-display font-semibold text-primary-600 mb-6 text-center tracking-wide">
              INICIE SESIÓN MEDIANTE:
            </h1>

            <div className="w-full flex flex-col items-center gap-4 mb-8">
              <LoginMethodButton
                icon="qr"
                label="ESCANEAR QR"
                selected={false}
                onPress={() => toggle("qr")}
              />
              <LoginMethodButton
                icon="id"
                label="USAR ID"
                selected={false}
                onPress={() => toggle("identidad")}
              />
              <LoginMethodButton
                icon="code"
                label={"USAR CÓDIGO DE EMPLEADO"}
                selected={false}
                onPress={() => toggle("empleado")}
              />
            </div>

            <Link
              to="/register"
              className="block text-center text-base md:text-lg font-display font-semibold text-danger-600 hover:underline whitespace-pre-line"
            >
              {"¿Usuario Nuevo?\nCrea tu cuenta"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
