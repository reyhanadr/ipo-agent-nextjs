import { create } from "zustand";
import { persist } from "zustand/middleware";
import { translations } from "../i18n/translations";
import type { LanguageCode } from "../i18n/translations";

interface LanguageState {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      language: "id", // Bahasa Indonesia as default
      setLanguage: (language) => set({ language }),
    }),
    {
      name: "ipo-agent-language",
    }
  )
);

export function useTranslation() {
  const language = useLanguageStore((state) => state.language);
  const setLanguage = useLanguageStore((state) => state.setLanguage);
  
  const t = translations[language] || translations.id;
  return { t, language, setLanguage };
}
export type { LanguageCode };
