import { createTheme, type DefaultMantineSize } from "@mantine/core";

type ExtendedSpacing = "xxs" | DefaultMantineSize;

declare module "@mantine/core" {
  export interface MantineThemeSizesOverride {
    spacing: Record<ExtendedSpacing, string>;
  }
}

export const uiTokens = {
  icons: {
    detail: 14,
    control: 16,
    action: 18,
    feature: 22,
    empty: 24,
  },
  iconTiles: {
    compact: 34,
    feature: 44,
    empty: 52,
  },
  motion: {
    fast: 150,
    normal: 250,
    slow: 350,
  },
  layout: {
    headerHeight: 60,
    navbarWidth: 260,
    emptyStateMaxWidth: 420,
    listMaxHeight: 420,
    selectMaxWidth: 280,
  },
  feedback: {
    toastLimit: 4,
    toastAutoClose: 5000,
  },
} as const;

export const theme = createTheme({
  primaryColor: "blue",
  primaryShade: { light: 8, dark: 8 },
  defaultRadius: "md",
  spacing: {
    xxs: "0.25rem",
  },
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  headings: {
    fontWeight: "600",
  },
});
