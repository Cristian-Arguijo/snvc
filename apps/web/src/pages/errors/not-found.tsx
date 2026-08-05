import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";

// Se muestra cuando la ruta no existe (error 404 del router)
export function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-6">
      <div className="card-surface max-w-md w-full p-8 text-center">
        <div className="flex justify-center mb-6">
          <Logo width={120} />
        </div>
        <p className="font-mono text-sm text-neutral-500 mb-2">404</p>
        <h1 className="text-2xl font-display font-semibold text-neutral-900">Página no encontrada</h1>
        <p className="mt-2 text-sm text-neutral-600 font-body">
          La ruta que buscas no existe o fue movida.
        </p>
        <div className="mt-6">
          <Link to="/dashboard">
            <Button>Ir al inicio</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
