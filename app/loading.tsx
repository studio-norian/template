"use client";

import { Center, Loader, Stack, Text } from "@mantine/core";
import { useTranslation } from "react-i18next";

export default function LoadingPage() {
  const { t } = useTranslation();

  return (
    <Center mih="60vh" role="status" aria-live="polite">
      <Stack align="center" gap="sm">
        <Loader aria-hidden="true" />
        <Text c="dimmed">{t("common.loading")}</Text>
      </Stack>
    </Center>
  );
}
