import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { en } from "./locales/en";
import { es } from "./locales/es";

type Lang = "es" | "en";

const STORAGE_KEY = "sncv_lang";

const I18nContext = createContext<{
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (path: string, fallback?: string, vars?: Record<string, string | number>) => string;
}>({
  lang: "es",
  setLang: () => {},
  t: () => "",
});

function getNested(obj: any, path: string) {
  return path.split(".").reduce((acc, p) => (acc && acc[p] !== undefined ? acc[p] : undefined), obj);
}

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY) as Lang | null;
      return stored ?? "es";
    } catch {
      return "es";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {}
  }, [lang]);

  const setLang = (l: Lang) => setLangState(l);

  const messages = useMemo(() => ({ en, es }), []);

  const t = (path: string, fallback?: string, vars?: Record<string, string | number>) => {
    const m = getNested(messages[lang], path);
    let value = m === undefined ? fallback ?? path : String(m);
    if (!vars) return value;
    return Object.entries(vars).reduce(
      (acc, [key, param]) => acc.replaceAll(`{${key}}`, String(param)),
      value,
    );
  };

  return <I18nContext.Provider value={{ lang, setLang, t }}>{children}</I18nContext.Provider>;
};

export function useTranslation() {
  return useContext(I18nContext);
}
