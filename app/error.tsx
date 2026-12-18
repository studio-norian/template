"use client";

import ui from "@/styles/layout.module.css";
import { Button, Container, Stack, Text, Title } from "@mantine/core";
import { useTranslation } from "react-i18next";
import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: unknown;
  reset: () => void;
}) {
  const { t } = useTranslation();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container className={ui.block} size="sm">
      <Stack className={ui.gapMD} align="flex-start">
        <Title order={1}>{t("error.title")}</Title>
        <Text className={ui.muted}>{t("error.description")}</Text>
        <Button onClick={reset}>{t("common.retry")}</Button>
      </Stack>
    </Container>
  );
}
