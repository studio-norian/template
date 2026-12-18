"use client";

import ui from "@/styles/layout.module.css";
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
    <Group
      className={ui.gapMD}
      justify="space-between"
      align={align}
      wrap="wrap"
    >
      <Stack className={ui.gapXXS}>
        <Title order={1} size="h2">
          {title}
        </Title>
        {description ? <Text className={ui.muted}>{description}</Text> : null}
      </Stack>
      {actions ? (
        <Group className={ui.gapSM} wrap="wrap">
          {actions}
        </Group>
      ) : null}
    </Group>
  );
}
