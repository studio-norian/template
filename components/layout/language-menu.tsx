"use client";

import { ActionIcon, Menu } from "@mantine/core";
import { Check as CheckIcon, Languages as LanguagesIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { supportedLanguages, type SupportedLanguage } from "@/lib/i18n";
import { usePreferencesStore } from "@/stores/preferences";
import { uiTokens } from "@/styles/theme";

const languageLabelKeys: Record<SupportedLanguage, string> = {
  en: "settings.language.english",
  es: "settings.language.spanish",
};

export function LanguageMenu() {
  const { t } = useTranslation();
  const language = usePreferencesStore((state) => state.language);
  const setLanguage = usePreferencesStore((state) => state.setLanguage);

  return (
    <Menu position="bottom-end" withinPortal>
      <Menu.Target>
        <ActionIcon
          variant="default"
          size="lg"
          aria-label={t("settings.language.title")}
          title={t("settings.language.title")}
        >
          <LanguagesIcon size={uiTokens.icons.action} />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Label>{t("settings.language.title")}</Menu.Label>
        {supportedLanguages.map((code) => (
          <Menu.Item
            key={code}
            onClick={() => setLanguage(code)}
            rightSection={
              language === code ? (
                <CheckIcon size={uiTokens.icons.detail} />
              ) : null
            }
          >
            {t(languageLabelKeys[code])}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}
