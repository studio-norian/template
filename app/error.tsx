"use client";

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
    <Container size="sm" py="xl">
      <Stack align="flex-start" gap="md">
        <Title order={1}>{t("error.title")}</Title>
        <Text c="dimmed">{t("error.description")}</Text>
        <Button onClick={reset}>{t("common.retry")}</Button>
      </Stack>
    </Container>
  );
}
