"use client";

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
    <Stack gap="xl">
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
        <Card withBorder radius="md" padding="lg">
          <Stack gap="md">
            <ThemeIcon
              size={uiTokens.iconTiles.feature}
              radius="md"
              variant="light"
            >
              <ListIcon size={uiTokens.icons.feature} />
            </ThemeIcon>
            <Stack gap="xxs">
              <Title order={2} size="h3">
                {t("home.items.title")}
              </Title>
              <Text c="dimmed">{t("home.items.description")}</Text>
            </Stack>
            <Button
              component={Link}
              href="/items"
              variant="light"
              rightSection={<ArrowRightIcon size={uiTokens.icons.control} />}
              w="fit-content"
            >
              {t("home.items.action")}
            </Button>
          </Stack>
        </Card>

        <Card withBorder radius="md" padding="lg">
          <Stack gap="md">
            <ThemeIcon
              size={uiTokens.iconTiles.feature}
              radius="md"
              variant="light"
              color="grape"
            >
              <SettingsIcon size={uiTokens.icons.feature} />
            </ThemeIcon>
            <Stack gap="xxs">
              <Title order={2} size="h3">
                {t("home.settings.title")}
              </Title>
              <Text c="dimmed">{t("home.settings.description")}</Text>
            </Stack>
            <Button
              component={Link}
              href="/settings"
              variant="light"
              color="grape"
              rightSection={<ArrowRightIcon size={uiTokens.icons.control} />}
              w="fit-content"
            >
              {t("home.settings.action")}
            </Button>
          </Stack>
        </Card>
      </SimpleGrid>

      <Card withBorder radius="md" padding="lg">
        <Stack gap="lg">
          <Stack gap="xxs">
            <Title order={2} size="h3">
              {t("home.foundations.title")}
            </Title>
            <Text c="dimmed">{t("home.foundations.description")}</Text>
          </Stack>

          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
            {foundations.map(({ key, icon: Icon }) => (
              <Group key={key} gap="sm" wrap="nowrap" align="flex-start">
                <ThemeIcon
                  size={uiTokens.iconTiles.compact}
                  radius="md"
                  variant="light"
                  color="gray"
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
