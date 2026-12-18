"use client";

import ui from "@/styles/layout.module.css";
import Link from "next/link";
import { Button, Container, Stack, Text, Title } from "@mantine/core";
import { useTranslation } from "react-i18next";

export default function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <Container className={ui.block} component="main" size="sm">
      <Stack className={ui.gapMD} align="flex-start">
        <Text className={ui.bold} aria-hidden="true">
          404
        </Text>
        <Title order={1}>{t("notFound.title")}</Title>
        <Text className={ui.muted}>{t("notFound.description")}</Text>
        <Button component={Link} href="/">
          {t("notFound.backHome")}
        </Button>
      </Stack>
    </Container>
  );
}
