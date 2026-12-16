"use client";

import { Group, Stack, Text, Title, type GroupProps } from "@mantine/core";
import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  description?: string;
  actions?: ReactNode;
  align?: GroupProps["align"];
};

export function PageHeader({
  title,
  description,
  actions,
  align = "flex-start",
}: PageHeaderProps) {
  return (
    <Group justify="space-between" align={align} gap="md" wrap="wrap">
      <Stack gap="xxs">
        <Title order={1} size="h2">
          {title}
        </Title>
        {description ? <Text c="dimmed">{description}</Text> : null}
      </Stack>
      {actions ? (
        <Group gap="sm" wrap="wrap">
          {actions}
        </Group>
      ) : null}
    </Group>
  );
}
