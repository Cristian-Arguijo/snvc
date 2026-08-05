import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "@/i18n/i18n";
import { useAuth } from "@/hooks/use-auth";
import { useTenant } from "@/hooks/use-tenant";
import { Card, CardSubtitle, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { ROLES_LABELS} from "@sncv/shared";

// Perfil del padre/encargado: sus datos, el centro activo y el
// boton para cerrar sesion.
export function PerfilPage() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { activeTenant } = useTenant();
  const navigate = useNavigate();

  const onLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  if (!user) return null;

  // Iniciales para el avatar (primera letra del nombre y del apellido)
  const initials = `${user.nombre?.[0] ?? user.nombres?.[0] ?? ""}${user.apellido?.[0] ?? user.apellidos?.[0] ?? ""}`.toUpperCase();

  return (
    <div>
      <div className="mb-3 md:hidden">
        <Link to="/hijos" className="text-sm text-primary-600 font-body font-medium hover:underline">
          ← {t("parent.title_my_children", "My children")}
        </Link>
      </div>

      <header className="mb-4 md:mb-6">
        <h1 className="font-display text-2xl md:text-3xl font-semibold text-neutral-900 leading-tight">
          {t("parent.profile.title", "My profile")}
        </h1>
        <p className="mt-1 text-sm text-neutral-600 font-body">
          {t("parent.profile.description", "Your account and active center details.")}
        </p>
      </header>

      <Card className="mb-4">
        <div className="flex items-center gap-4">
          <Avatar
            label={initials}
            size="lg"
            className="bg-tint-cyan text-primary-700"
          />
          <div>
            <p className="text-lg font-display font-semibold text-neutral-900">
              {user.nombre ?? user.nombres} {user.apellido ?? user.apellidos}
            </p>
            <p className="text-xs text-neutral-600 font-mono mt-0.5">{user.numeroIdentidad ?? "—"}</p>
            <p className="text-xs text-neutral-600 font-body mt-0.5">
              {ROLES_LABELS[user.rol]}
            </p>
          </div>
        </div>
      </Card>

      <Card className="mb-4">
        <CardTitle>{t("parent.profile.active_center_title", "Active center")}</CardTitle>
        <CardSubtitle>{t("parent.profile.active_center_subtitle", "The center where your children are registered.")}</CardSubtitle>
        <p className="mt-3 text-base font-display font-semibold text-neutral-900">
          {activeTenant?.nombre ?? "—"}
        </p>
        {activeTenant && (
          <p className="text-xs text-neutral-600 font-mono mt-1">
            {activeTenant.codigo} · {activeTenant.direccion ?? activeTenant.comuna ?? "Centro de salud"}
          </p>
        )}
      </Card>

      <Card>
        <CardTitle>{t("parent.profile.session_title", "Session")}</CardTitle>
        <CardSubtitle>{t("parent.profile.session_subtitle", "Sign out from this device.")}</CardSubtitle>
        <Button
          variant="danger"
          className="mt-4"
          onClick={onLogout}
          fullWidth
        >
          {t("parent.profile.logout", "Sign out")}
        </Button>
      </Card>
    </div>
  );
}
