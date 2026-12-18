"use client";

import ui from "@/styles/layout.module.css";
import { Alert, Button, Group } from "@mantine/core";
import { TriangleAlert as TriangleAlertIcon } from "lucide-react";
import { uiTokens } from "@/styles/theme";

type ErrorStateProps = {
  title: string;
  description?: string;
  retryLabel?: string;
  onRetry?: () => void;
};

export function ErrorState({
  title,
  description,
  retryLabel,
  onRetry,
}: ErrorStateProps) {
  return (
    <Alert
      color="red"
      variant="light"
      title={title}
      icon={<TriangleAlertIcon size={uiTokens.icons.action} />}
    >
      <Group
        className={ui.gapMD}
        justify="space-between"
        align="center"
        wrap="wrap"
      >
        {description ? <span>{description}</span> : null}
        {retryLabel && onRetry ? (
          <Button size="xs" variant="light" color="red" onClick={onRetry}>
            {retryLabel}
          </Button>
        ) : null}
      </Group>
    </Alert>
  );
}
