import { useTranslation } from "@/i18n/i18n";
import { useEffect, useRef, useState } from "react";

export function LanguageToggle({ className }: { className?: string }) {
  const { lang, setLang, t } = useTranslation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={className}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("language.label", "Language")}
      >
        <span className="flex items-center gap-2">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <circle cx="12" cy="12" r="10" />
            <path d="M2 12h20" />
          </svg>
          <span>{t("language.label", "Language")}</span>
        </span>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-40 bg-white border rounded-md shadow-lg z-50">
          <button
            type="button"
            onClick={() => {
              setLang("es");
              setOpen(false);
            }}
            className={`w-full text-left px-3 py-2 hover:bg-neutral-100 ${lang === "es" ? "font-semibold" : ""}`}
          >
            {t("language.options.es", "Español")}
          </button>
          <button
            type="button"
            onClick={() => {
              setLang("en");
              setOpen(false);
            }}
            className={`w-full text-left px-3 py-2 hover:bg-neutral-100 ${lang === "en" ? "font-semibold" : ""}`}
          >
            {t("language.options.en", "English")}
          </button>
        </div>
      )}
    </div>
  );
}
