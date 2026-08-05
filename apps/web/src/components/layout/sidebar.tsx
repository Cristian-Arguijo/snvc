import { NavLink } from "react-router-dom";
import { ROLES, ROLES_LABELS, type Rol } from "@sncv/shared";
import { cn } from "@/lib/cn";
import { useAuth } from "@/hooks/use-auth";
import { useTranslation } from "@/i18n/i18n";
import { Logo } from "@/components/ui/logo";
import { Icon, type IconName } from "@/components/ui/icon";

interface NavItem {
  to: string;
  labelKey: string;
  icon: IconName;
  roles: Rol[];
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  { to: "/dashboard", labelKey: "layout.sidebar.personal_dashboard", icon: "dashboard", roles: [ROLES.PERSONAL_SALUD] },
  { to: "/vacunas/registrar", labelKey: "layout.sidebar.personal_register_vaccine", icon: "syringe", roles: [ROLES.PERSONAL_SALUD] },
  { to: "/vacunas", labelKey: "layout.sidebar.personal_pending_vaccines", icon: "clock", roles: [ROLES.PERSONAL_SALUD] },
  { to: "/historial", labelKey: "layout.sidebar.personal_history", icon: "history", roles: [ROLES.PERSONAL_SALUD] },
  { to: "/delegaciones", labelKey: "layout.sidebar.personal_scan_delegation", icon: "qr", roles: [ROLES.PERSONAL_SALUD] },
  { to: "/admin/dashboard", labelKey: "layout.sidebar.admin_dashboard", icon: "dashboard", roles: [ROLES.ADMINISTRADOR] },
  { to: "/admin/personal", labelKey: "layout.sidebar.admin_staff", icon: "users", roles: [ROLES.ADMINISTRADOR] },
  { to: "/perfil", labelKey: "layout.sidebar.profile", icon: "id", roles: [ROLES.PADRE_ENCARGADO] },
  { to: "/hijos", labelKey: "layout.sidebar.parent_children", icon: "baby", roles: [ROLES.PADRE_ENCARGADO] },
  { to: "/qr", labelKey: "layout.sidebar.parent_qr_delegation", icon: "qr", roles: [ROLES.PADRE_ENCARGADO] },
];

interface SidebarProps {
  onNavigate?: () => void;
}

export function Sidebar({ onNavigate }: SidebarProps = {}) {
  const { user } = useAuth();
  const { t } = useTranslation();
  if (!user) return null;
  const items = NAV_ITEMS.filter((i) => i.roles.includes(user.rol));

  return (
    <aside className="w-64 shrink-0 border-r border-neutral-300 bg-white flex flex-col h-screen sticky top-0">
      <div className="px-6 py-6 border-b border-neutral-300">
        <Logo width={120} />
      </div>

      <nav className="flex-1 px-3 py-5 overflow-y-auto" aria-label="Navegación principal">
        <p className="px-3 mb-3 text-[10px] font-mono uppercase tracking-widest text-neutral-500">
          {ROLES_LABELS[user.rol]}
        </p>
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 px-3 h-10 rounded-md text-sm font-body font-medium transition-colors",
                    isActive
                      ? "bg-tint-cyan text-primary-700"
                      : "text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900",
                  )
                }
              >
                <span
                  className="flex h-5 w-5 items-center justify-center shrink-0"
                  aria-hidden
                >
                  <Icon name={item.icon} size={20} />
                </span>
                <span className="flex-1">{t(item.labelKey, item.labelKey)}</span>
                {item.badge && (
                  <span className="font-mono text-[10px] bg-primary-100 text-primary-700 px-1.5 py-0.5 rounded">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="px-6 py-4 border-t border-neutral-300">
        <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 mb-1">Versión</p>
        <p className="text-xs text-neutral-700 font-body">0.1.0</p>
      </div>
    </aside>
  );
}
