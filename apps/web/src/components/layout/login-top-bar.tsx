function GlobeIcon({ className }: { className?: string }) {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      <path d="M12 2a15.3 15.3 0 0 0-4 10 15.3 15.3 0 0 0 4 10 15.3 15.3 0 0 0 4-10 15.3 15.3 0 0 0-4-10z" />
    </svg>
  );
}

import { LanguageToggle } from "@/components/ui/language-toggle";
import { useTranslation } from "@/i18n/i18n";

export function LoginTopBar() {
  const { t } = useTranslation();

  return (
    <div className="flex items-center justify-between px-6 md:px-8 pt-6 md:pt-4">
      <LanguageToggle className="flex items-center gap-2 text-primary-600 hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 rounded-md px-2 py-1 -ml-2 font-display font-bold text-base md:text-xl" />
    </div>
  );
}
