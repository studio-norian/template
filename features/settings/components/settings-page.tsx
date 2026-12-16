"use client";

import {
  Button,
  Card,
  Divider,
  Group,
  SegmentedControl,
  Select,
  Stack,
  Switch,
  Text,
  Title,
  useMantineColorScheme,
} from "@mantine/core";
import { useTranslation } from "react-i18next";
import { isSupportedLanguage, supportedLanguages } from "@/lib/i18n";
import { usePreferencesStore } from "@/stores/preferences";
import { PageHeader } from "@/components/shared/page-header";
import { uiTokens } from "@/styles/theme";

const languageLabelKeys = {
  en: "settings.language.english",
  es: "settings.language.spanish",
} as const;

export function SettingsPage() {
  const { t } = useTranslation();
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  const language = usePreferencesStore((state) => state.language);
  const setLanguage = usePreferencesStore((state) => state.setLanguage);
  const sidebarCollapsed = usePreferencesStore(
    (state) => state.sidebarCollapsed,
  );
  const setSidebarCollapsed = usePreferencesStore(
    (state) => state.setSidebarCollapsed,
  );
  const resetPreferences = usePreferencesStore(
    (state) => state.resetPreferences,
  );

  const languageOptions = supportedLanguages.map((code) => ({
    value: code,
    label: t(languageLabelKeys[code]),
  }));

  return (
    <Stack gap="xl">
      <PageHeader
        title={t("settings.title")}
        description={t("settings.description")}
      />

      <Card withBorder radius="md" padding="lg">
        <Stack gap="lg">
          <Stack gap="xxs">
            <Title order={2} size="h3">
              {t("settings.appearance.title")}
            </Title>
            <Text c="dimmed">{t("settings.appearance.description")}</Text>
          </Stack>

          <SegmentedControl
            aria-label={t("settings.appearance.title")}
            value={colorScheme}
            onChange={(value) => {
              if (value === "auto" || value === "light" || value === "dark") {
                setColorScheme(value);
              }
            }}
            data={[
              {
                value: "auto",
                label: t("settings.appearance.auto"),
              },
              {
                value: "light",
                label: t("settings.appearance.light"),
              },
              {
                value: "dark",
                label: t("settings.appearance.dark"),
              },
            ]}
            w="fit-content"
          />

          <Divider />

          <Stack gap="xxs">
            <Title order={2} size="h3">
              {t("settings.language.title")}
            </Title>
            <Text c="dimmed">{t("settings.language.description")}</Text>
          </Stack>

          <Select
            data={languageOptions}
            value={language}
            onChange={(value) => {
              if (isSupportedLanguage(value)) {
                setLanguage(value);
              }
            }}
            allowDeselect={false}
            w={{ base: "100%", sm: uiTokens.layout.selectMaxWidth }}
            aria-label={t("settings.language.title")}
          />

          <Divider />

          <Stack gap="xxs">
            <Title order={2} size="h3">
              {t("settings.layout.title")}
            </Title>
            <Text c="dimmed">{t("settings.layout.description")}</Text>
          </Stack>

          <Switch
            checked={sidebarCollapsed}
            onChange={(event) =>
              setSidebarCollapsed(event.currentTarget.checked)
            }
            label={t("settings.layout.collapseSidebar")}
          />

          <Divider />

          <Group justify="space-between" align="center" wrap="wrap">
            <Stack gap="xxs">
              <Text fw={600}>{t("settings.reset.title")}</Text>
              <Text size="sm" c="dimmed">
                {t("settings.reset.description")}
              </Text>
            </Stack>
            <Button
              variant="default"
              onClick={() => {
                resetPreferences();
                setColorScheme("auto");
              }}
            >
              {t("settings.reset.action")}
            </Button>
          </Group>
        </Stack>
      </Card>
    </Stack>
  );
}
