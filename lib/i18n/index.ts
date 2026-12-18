import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import {
  resources,
  defaultLanguage,
  supportedLanguages,
} from "@/config/languages";
export * from "@/config/languages";
void i18n.use(initReactI18next).init({
  resources,
  lng: defaultLanguage,
  fallbackLng: defaultLanguage,
  supportedLngs: [...supportedLanguages],
  defaultNS: "common",
  ns: ["common"],
  interpolation: { escapeValue: false },
  initAsync: false,
  returnNull: false,
  react: { useSuspense: false },
});

export { i18n };
