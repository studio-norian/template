"use client";

import ui from "@/styles/layout.module.css";
import { routes } from "@/config/navigation";
import Link from "next/link";
import {
  Badge,
  Button,
  Card,
  Group,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import {
  ArrowRight as ArrowRightIcon,
  Braces as BracesIcon,
  Database as DatabaseIcon,
  FileText as FileTextIcon,
  Languages as LanguagesIcon,
  List as ListIcon,
  Settings as SettingsIcon,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/shared/page-header";
import { uiTokens } from "@/styles/theme";

const foundations = [
  { key: "home.foundations.persistence", icon: DatabaseIcon },
  { key: "home.foundations.query", icon: BracesIcon },
  { key: "home.foundations.forms", icon: FileTextIcon },
  { key: "home.foundations.i18n", icon: LanguagesIcon },
] as const;

export function HomeView() {
  const { t } = useTranslation();

  return (
    <Stack className={ui.gapXL}>
      <PageHeader
        title={t("home.title")}
        description={t("home.description")}
        actions={
          <Badge variant="light" size="lg">
            {t("home.badge")}
          </Badge>
        }
      />

      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
        <Card className={ui.card}>
          <Stack className={ui.gapMD}>
            <ThemeIcon
              size={uiTokens.iconTiles.feature}
              radius="md"
              variant="light"
            >
              <ListIcon size={uiTokens.icons.feature} />
            </ThemeIcon>
            <Stack className={ui.gapXXS}>
              <Title order={2} size="h3">
                {t("home.items.title")}
              </Title>
              <Text className={ui.muted}>{t("home.items.description")}</Text>
            </Stack>
            <Button
              component={Link}
              href={routes.items}
              variant="filled"
              rightSection={<ArrowRightIcon size={uiTokens.icons.control} />}
              className={ui.fit}
            >
              {t("home.items.action")}
            </Button>
          </Stack>
        </Card>

        <Card className={ui.card}>
          <Stack className={ui.gapMD}>
            <ThemeIcon
              size={uiTokens.iconTiles.feature}
              radius="md"
              variant="light"
            >
              <SettingsIcon size={uiTokens.icons.feature} />
            </ThemeIcon>
            <Stack className={ui.gapXXS}>
              <Title order={2} size="h3">
                {t("home.settings.title")}
              </Title>
              <Text className={ui.muted}>{t("home.settings.description")}</Text>
            </Stack>
            <Button
              component={Link}
              href={routes.settings}
              variant="light"

              rightSection={<ArrowRightIcon size={uiTokens.icons.control} />}
              className={ui.fit}
            >
              {t("home.settings.action")}
            </Button>
          </Stack>
        </Card>
      </SimpleGrid>

      <Card className={ui.card}>
        <Stack className={ui.gapLG}>
          <Stack className={ui.gapXXS}>
            <Title order={2} size="h3">
              {t("home.foundations.title")}
            </Title>
            <Text className={ui.muted}>
              {t("home.foundations.description")}
            </Text>
          </Stack>

          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
            {foundations.map(({ key, icon: Icon }) => (
              <Group
                className={ui.gapSM}
                key={key}
                wrap="nowrap"
                align="flex-start"
              >
                <ThemeIcon
                  size={uiTokens.iconTiles.compact}
                  radius="md"
                  variant="light"
                  color={uiTokens.colors.neutral}
                >
                  <Icon size={uiTokens.icons.control} />
                </ThemeIcon>
                <Text size="sm">{t(key)}</Text>
              </Group>
            ))}
          </SimpleGrid>
        </Stack>
      </Card>
    </Stack>
  );
}
