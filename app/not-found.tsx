"use client";

import Link from "next/link";
import { Button, Container, Stack, Text, Title } from "@mantine/core";
import { useTranslation } from "react-i18next";

export default function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <Container component="main" size="sm" py="xl">
      <Stack align="flex-start" gap="md">
        <Text fw={700} aria-hidden="true">
          404
        </Text>
        <Title order={1}>{t("notFound.title")}</Title>
        <Text c="dimmed">{t("notFound.description")}</Text>
        <Button component={Link} href="/">
          {t("notFound.backHome")}
        </Button>
      </Stack>
    </Container>
  );
}
