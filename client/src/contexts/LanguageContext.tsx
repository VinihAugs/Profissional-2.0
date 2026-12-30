import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
const locales = ["en", "pt-BR", "ja"] as const;
type Index = 0 | 1 | 2;
const Context = createContext({
  i: 0 as Index,
  set: (_i: Index) => {},
  lang: "en",
});
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [i, set] = useState<Index>(() => {
    try {
      const v = localStorage.getItem("language");
      return v === "pt" || v === "pt-BR" ? 1 : v === "ja" ? 2 : 0;
    } catch {
      return 0;
    }
  });
  const lang = locales[i];
  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem("language", lang);
    } catch {
      /* Session only */
    }
  }, [lang]);
  return (
    <Context.Provider value={{ i, set, lang }}>{children}</Context.Provider>
  );
}
export function useLanguage() {
  const ctx = useContext(Context);
  return {
    ...ctx,
    t: (en: string, pt: string, ja: string) => [en, pt, ja][ctx.i],
  };
}
