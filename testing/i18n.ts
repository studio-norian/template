import { createInstance } from "i18next";
import { resources } from "@/lib/i18n";

export function createTestI18n() {
  const instance = createInstance();
  void instance.init({
    resources,
    lng: "en",
    fallbackLng: "en",
    defaultNS: "common",
    initAsync: false,
    interpolation: { escapeValue: false },
  });
  return instance;
}
