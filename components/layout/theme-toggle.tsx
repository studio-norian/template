"use client";

import {
  ActionIcon,
  useComputedColorScheme,
  useMantineColorScheme,
} from "@mantine/core";
import { Moon as MoonIcon, Sun as SunIcon } from "lucide-react";
import { useHydrated } from "@/lib/use-hydrated";
import { useTranslation } from "react-i18next";
import { uiTokens } from "@/styles/theme";

export function ThemeToggle() {
  const hydrated = useHydrated();
  const { t } = useTranslation();
  const { setColorScheme } = useMantineColorScheme();
  const computedColorScheme = useComputedColorScheme("light", {
    getInitialValueInEffect: true,
  });

  const isDark = hydrated && computedColorScheme === "dark";
  const label = isDark ? t("common.switchToLight") : t("common.switchToDark");

  return (
    <ActionIcon
      variant="default"
      size="lg"
      onClick={() => setColorScheme(isDark ? "light" : "dark")}
      aria-label={label}
      title={label}
    >
      {isDark ? (
        <SunIcon size={uiTokens.icons.action} />
      ) : (
        <MoonIcon size={uiTokens.icons.action} />
      )}
    </ActionIcon>
  );
}
