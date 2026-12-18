import brand from "./brand.json";
import app from "./app.json";
import en from "@/lib/i18n/locales/en";
import es from "@/lib/i18n/locales/es";

export const supportedLanguages = ["en", "es"] as const;
export type SupportedLanguage = (typeof supportedLanguages)[number];
export const languageLabelKeys = {
  en: "settings.language.english",
  es: "settings.language.spanish",
} satisfies Record<SupportedLanguage, string>;
function localized(copy: typeof en) {
  return {
    ...copy,
    app: {
      ...copy.app,
      name: app.name,
      shortName: brand.shortName || app.name,
    },
  };
}
export const resources = {
  en: { common: localized(en) },
  es: { common: localized(es) },
} satisfies Record<SupportedLanguage, { common: typeof en }>;
export function isSupportedLanguage(
  value: unknown,
): value is SupportedLanguage {
  return (
    typeof value === "string" &&
    supportedLanguages.some((code) => code === value)
  );
}
if (!isSupportedLanguage(app.defaultLanguage))
  throw Error("Unsupported default language");
export const defaultLanguage: SupportedLanguage = app.defaultLanguage;
export const messages = resources[defaultLanguage].common;

type MessagePath<T> = {
  [K in keyof T & string]: T[K] extends string
    ? K
    : `${K}.${MessagePath<T[K]>}`;
}[keyof T & string];
export type MessageKey = MessagePath<typeof messages>;
