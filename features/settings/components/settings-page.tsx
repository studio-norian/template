"use client";

import dynamic from "next/dynamic";
import { enabled } from "@/lib/push/config";
import { PageContainer } from "@/components/shared/patterns";
import ui from "@/styles/layout.module.css";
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
import { initialScheme } from "@/styles/brand";
import { useHydrated } from "@/lib/use-hydrated";
import { useTranslation } from "react-i18next";
import {
  isSupportedLanguage,
  supportedLanguages,
  languageLabelKeys,
} from "@/lib/i18n";
import { usePreferencesStore } from "@/stores/preferences";
import { PageHeader } from "@/components/shared/page-header";

const PushSettings = dynamic(() =>
  import("./push-settings").then((m) => m.PushSettings),
);

export function SettingsPage() {
  const hydrated = useHydrated();
  const { t } = useTranslation();
  const { colorScheme, setColorScheme, clearColorScheme } =
    useMantineColorScheme();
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
    <PageContainer reading>
      <PageHeader
        title={t("settings.title")}
        description={t("settings.description")}
      />

      <Card className={ui.card}>
        <Stack className={ui.gapLG}>
          <Stack className={ui.gapXXS}>
            <Title order={2} size="h3">
              {t("settings.appearance.title")}
            </Title>
            <Text className={ui.muted}>
              {t("settings.appearance.description")}
            </Text>
          </Stack>
          <SegmentedControl
            aria-label={t("settings.appearance.title")}
            value={hydrated ? colorScheme : initialScheme}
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
            className={ui.fit}
          />
          <Divider />
          <Stack className={ui.gapXXS}>
            <Title order={2} size="h3">
              {t("settings.language.title")}
            </Title>
            <Text className={ui.muted}>
              {t("settings.language.description")}
            </Text>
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
            className={ui.select}
            aria-label={t("settings.language.title")}
          />
          <section className={ui.desktop}>
            {" "}
            <Divider />
            <Stack className={ui.gapXXS}>
              <Title order={2} size="h3">
                {t("settings.layout.title")}
              </Title>
              <Text className={ui.muted}>
                {t("settings.layout.description")}
              </Text>
            </Stack>
            <Switch
              checked={sidebarCollapsed}
              onChange={(event) =>
                setSidebarCollapsed(event.currentTarget.checked)
              }
              label={t("settings.layout.collapseSidebar")}
            />
          </section>{" "}
        </Stack>
      </Card>
      {enabled && <PushSettings />}
      <Card className={ui.card}>
        <Stack>
          <Group justify="space-between" align="center" wrap="wrap">
            <Stack className={ui.gapXXS}>
              <Text className={ui.strong}>{t("settings.reset.title")}</Text>
              <Text className={ui.muted} size="sm">
                {t("settings.reset.description")}
              </Text>
            </Stack>
            <Button
              variant="default"
              onClick={() => {
                resetPreferences();
                clearColorScheme();
              }}
            >
              {t("settings.reset.action")}
            </Button>
          </Group>
        </Stack>
      </Card>
    </PageContainer>
  );
}
