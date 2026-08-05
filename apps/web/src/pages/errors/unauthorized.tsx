import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";

// Se muestra cuando el usuario esta logueado pero su rol no tiene
// permiso para ver la pagina que intento abrir (ver RoleGuard)
export function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-6">
      <div className="card-surface max-w-md w-full p-8 text-center">
        <div className="flex justify-center mb-6">
          <Logo width={120} />
        </div>
        <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-tint-cyan flex items-center justify-center text-primary-600 font-display font-bold text-xl">
          !
        </div>
        <h1 className="text-2xl font-display font-semibold text-neutral-900">Sin acceso</h1>
        <p className="mt-2 text-sm text-neutral-600 font-body">
          Tu rol no tiene permiso para acceder a esta sección. Si crees que es un error, contacta al
          administrador de tu centro.
        </p>
        <div className="mt-6">
          <Button variant="secondary" onClick={() => window.history.back()}>
            Volver
          </Button>
          <Link to="/login" className="ml-3 text-sm text-primary-600 font-body font-medium hover:underline">
            Iniciar sesión con otro usuario
          </Link>
        </div>
      </div>
    </div>
  );
}
