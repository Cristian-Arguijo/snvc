import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { ROLES } from "@sncv/shared";
import { Sidebar } from "./sidebar";
import { TopBar } from "./topbar";
import { MobileShell } from "./mobile-shell";
import { useAuth } from "@/hooks/use-auth";
import { Avatar } from "@/components/ui/avatar";
import { useTenant } from "@/hooks/use-tenant";
import { useIsMobile } from "@/hooks/use-is-mobile";
import { cn } from "@/lib/cn";

export function AppShell() {
  const { user } = useAuth();
  const { activeTenant } = useTenant();
  const location = useLocation();
  const isMobile = useIsMobile(768);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [drawerOpen]);

  useEffect(() => {
    if (window.innerWidth >= 768) setDrawerOpen(false);
  }, [isMobile]);

  const initials = user
    ? `${user.nombre?.[0] ?? user.nombres?.[0] ?? ""}${user.apellido?.[0] ?? user.apellidos?.[0] ?? ""}`.toUpperCase()
    : "??";

  if (user?.rol === ROLES.PADRE && isMobile) {
    return (
      <MobileShell />
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#FAF8F5]">
      <div
        className={cn(
          "fixed inset-0 z-20 bg-neutral-900/40 md:hidden transition-opacity duration-200",
          drawerOpen ? "opacity-100" : "opacity-0 pointer-events-none",
        )}
        onClick={() => setDrawerOpen(false)}
        aria-hidden
      />

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 w-64 md:static md:translate-x-0",
          "transition-transform duration-200 ease-out",
          drawerOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <Sidebar onNavigate={() => setDrawerOpen(false)} />
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="md:hidden flex items-center gap-3 px-4 h-14 border-b border-neutral-300 bg-white shrink-0">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Abrir menú"
            className="p-2 -ml-2 h-10 w-10 inline-flex items-center justify-center rounded-md hover:bg-neutral-100 active:bg-neutral-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
          >
            <span aria-hidden className="text-xl leading-none">☰</span>
          </button>
          <span className="font-display font-semibold text-sm text-neutral-900 truncate flex-1">
            {activeTenant?.nombre ?? "SNCV"}
          </span>
          <Avatar
            label={initials}
            size="sm"
            className="bg-tint-cyan text-primary-700"
          />
        </header>

        <div className="hidden md:block">
          <TopBar />
        </div>

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
