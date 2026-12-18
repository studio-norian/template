"use client";

import ui from "@/styles/layout.module.css";
import { Button, Center, Stack, Text, ThemeIcon, Title } from "@mantine/core";
import type { ReactNode } from "react";
import { uiTokens } from "@/styles/theme";

type EmptyStateProps = {
  icon: ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <Center className={ui.block}>
      <Stack className={ui.emptyGapSM} align="center">
        <ThemeIcon size={uiTokens.iconTiles.empty} radius="xl" variant="light">
          {icon}
        </ThemeIcon>
        <Title className={ui.center} order={2} size="h4">
          {title}
        </Title>
        {description ? (
          <Text className={ui.mutedCenter}>{description}</Text>
        ) : null}
        {actionLabel && onAction ? (
          <Button onClick={onAction}>{actionLabel}</Button>
        ) : null}
      </Stack>
    </Center>
  );
}
