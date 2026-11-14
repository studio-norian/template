"use client";

import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { usePreferencesStore } from "@/stores/preferences";

export function LanguageSync() {
  const language = usePreferencesStore((state) => state.language);
  const { i18n } = useTranslation();

  useEffect(() => {
    if (i18n.resolvedLanguage !== language) {
      void i18n.changeLanguage(language).catch(() => undefined);
    }

    document.documentElement.lang = language;
  }, [i18n, language]);

  return null;
}
