import { createTheme, type DefaultMantineSize } from "@mantine/core";
import {
  activeDesignStyle,
  designStyleProfiles,
  type DesignStyleId,
} from "./style-profiles";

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

export function createAppTheme(styleId: DesignStyleId = activeDesignStyle) {
  const profile = designStyleProfiles[styleId];

  return createTheme({
    primaryColor: profile.primaryColor,
    primaryShade: profile.primaryShade,
    defaultRadius: profile.defaultRadius,
    spacing: {
      xxs: "0.25rem",
    },
    fontFamily: profile.fontFamily,
    headings: {
      fontWeight: profile.headingWeight,
    },
    components: {
      Card: {
        defaultProps: {
          withBorder: profile.card.withBorder,
          ...(profile.card.shadow ? { shadow: profile.card.shadow } : {}),
        },
      },
    },
  });
}

export const theme = createAppTheme();
