import type { ReactNode } from "react";
import { Logo } from "@/components/ui/logo";
import { AuthDecorativeBg } from "@/components/auth/auth-decorative-bg";
import { useTranslation } from "@/i18n/i18n";

interface LoginFormShellProps {
  children: ReactNode;
  onBack: () => void;
  showIllustration?: boolean;
}

export function LoginFormShell({ children, onBack, showIllustration = true }: LoginFormShellProps) {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen flex bg-white">
      {showIllustration && (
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
      )}

      <div className="flex-1 flex flex-col bg-white relative min-h-screen">
        <button type="button" onClick={onBack} aria-label={t("common.back", "Volver")} className="absolute top-5 left-5 md:top-8 md:left-8 z-10 h-11 w-11 flex items-center justify-center text-danger-600 hover:bg-neutral-100 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        <AuthDecorativeBg />

        <div className="relative flex-1 flex items-start md:items-center justify-center px-6 py-12 md:px-12 md:pl-20">
          {children}
        </div>
      </div>
    </div>
  );
}
