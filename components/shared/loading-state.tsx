"use client";

import ui from "@/styles/layout.module.css";
import { Center, Loader, Stack, Text } from "@mantine/core";

export function LoadingState({ label }: { label: string }) {
  return (
    <Center className={ui.block}>
      <Stack className={ui.gapSM} align="center">
        <Loader />
        <Text className={ui.muted}>{label}</Text>
      </Stack>
    </Center>
  );
}
