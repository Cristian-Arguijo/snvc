import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/cn";

export interface BottomNavItem {
  key: string;
  label: string;
  to: string;
  icon: string;
}

interface BottomNavProps {
  items: BottomNavItem[];
}

export function BottomNav({ items }: BottomNavProps) {
  const location = useLocation();

  return (
    <nav
      aria-label="Navegación inferior"
      className="flex shrink-0 bg-white border-t border-neutral-300 pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_8px_rgba(0,0,0,0.04)]"
    >
      {items.map((item) => {
        const isActive = location.pathname === item.to || location.pathname.startsWith(item.to + "/");
        return (
          <Link
            key={item.key}
            to={item.to}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "relative flex-1 flex flex-col items-center justify-center gap-1 h-16 min-h-[64px] py-2 transition-colors",
              isActive ? "text-primary-600" : "text-neutral-600 hover:text-neutral-900 active:bg-neutral-50",
            )}
          >
            {isActive && (
              <span
                aria-hidden
                className="absolute top-0 inset-x-3 h-0.5 bg-primary-600 rounded-b-full"
              />
            )}
            <span aria-hidden className="text-2xl leading-none">
              {item.icon}
            </span>
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider">
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
