"use client";

import ui from "@/styles/layout.module.css";
import { Center, Loader, Stack, Text } from "@mantine/core";
import { useTranslation } from "react-i18next";

export default function LoadingPage() {
  const { t } = useTranslation();

  return (
    <Center className={ui.loading} role="status" aria-live="polite">
      <Stack className={ui.gapSM} align="center">
        <Loader aria-hidden="true" />
        <Text className={ui.muted}>{t("common.loading")}</Text>
      </Stack>
    </Center>
  );
}
