"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  LANG_COOKIE_MAX_AGE,
  LANG_COOKIE_NAME,
  resolveLang,
  type Lang,
} from "@/lib/i18n";

type LanguageContextValue = {
  lang: Lang;
  setLang: (nextLang: string) => void;
};

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

type LanguageProviderProps = {
  children: ReactNode;
  initialLang: string;
};

function persistLangCookie(lang: Lang) {
  const secureAttribute = window.location.protocol === "https:" ? "; Secure" : "";

  document.cookie = `${LANG_COOKIE_NAME}=${encodeURIComponent(lang)}; Path=/; Max-Age=${LANG_COOKIE_MAX_AGE}; SameSite=Lax${secureAttribute}`;
}

export function LanguageProvider({ children, initialLang }: LanguageProviderProps) {
  const [lang, setLangState] = useState<Lang>(() => resolveLang(initialLang));

  const setLang = useCallback((nextLang: string) => {
    const resolvedLang = resolveLang(nextLang);
    setLangState(resolvedLang);
    persistLangCookie(resolvedLang);
  }, []);

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider.");
  }

  return context;
}