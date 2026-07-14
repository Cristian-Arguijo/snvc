import type { ReactNode } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import { useTenant } from "@/hooks/use-tenant";
import { Avatar } from "@/components/ui/avatar";
import { BottomNav, type BottomNavItem } from "./bottom-nav";
import { Button } from "@/components/ui/button";

const NAV_ITEMS: BottomNavItem[] = [
  { key: "hijos", label: "Hijos", to: "/hijos", icon: "👨‍👩‍👧" },
  { key: "agenda", label: "Agenda", to: "/hijos", icon: "📅" },
  { key: "perfil", label: "Perfil", to: "/perfil", icon: "👤" },
];

interface MobileShellProps {
  children?: ReactNode;
}

export function MobileShell({ children }: MobileShellProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { activeTenant } = useTenant();

  const onLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const initials = user
    ? `${user.nombre?.[0] ?? user.nombres?.[0] ?? ""}${user.apellido?.[0] ?? user.apellidos?.[0] ?? ""}`.toUpperCase()
    : "??";

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#FAF8F5]">
      <header className="shrink-0 bg-white border-b border-neutral-300 px-4 h-14 flex items-center gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-500">SNCV</p>
          <p className="text-sm font-display font-semibold text-neutral-900 truncate">
            {activeTenant?.nombre ?? "—"}
          </p>
        </div>
        <Avatar
          label={initials}
          size="sm"
          className="bg-tint-cyan text-primary-700"
        />
        <Button
          variant="ghost"
          size="sm"
          onClick={onLogout}
          className="h-10 w-10 p-0"
          aria-label="Cerrar sesión"
        >
          <span aria-hidden>↪</span>
        </Button>
      </header>

      <main className="flex-1 overflow-y-auto p-4" key={location.pathname}>
        {children ?? <Outlet />}
      </main>

      <BottomNav items={NAV_ITEMS} />
    </div>
  );
}
