import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { useTranslation } from "@/i18n/i18n";

// Se muestra cuando la ruta no existe (error 404 del router)
export function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-6">
      <div className="card-surface max-w-md w-full p-8 text-center">
        <div className="flex justify-center mb-6">
          <Logo width={120} />
        </div>
        <p className="font-mono text-sm text-neutral-500 mb-2">404</p>
        <h1 className="text-2xl font-display font-semibold text-neutral-900">
          {t("errors.not_found.title", "Página no encontrada")}
        </h1>
        <p className="mt-2 text-sm text-neutral-600 font-body">
          {t("errors.not_found.message", "La ruta que buscas no existe o fue movida.")}
        </p>
        <div className="mt-6">
          <Link to="/dashboard">
            <Button>{t("errors.not_found.home", "Ir al inicio")}</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
