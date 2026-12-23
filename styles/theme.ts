import layout from "./layout.module.css";
import { brandTheme } from "./brand";
import {
  mergeThemeOverrides,
  createTheme,
  type DefaultMantineSize,
} from "@mantine/core";
import {
  activeDesignStyle,
  resolveDesign,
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
  colors: {
    positive: "teal",
    danger: "red",
    destructive: "red.9",
    pending: "orange",
    neutral: "gray",
    success: "green",
    info: "blue",
  },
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
    navbarWidth: 232,
    compactNavbar: 192,
  },
  feedback: {
    toastLimit: 4,
    toastAutoClose: 5000,
  },
} as const;

export function createAppTheme(styleId: DesignStyleId = activeDesignStyle) {
  const profile = designStyleProfiles[styleId];
  const productDesign = resolveDesign(styleId);

  return createTheme({
    colors: {
      teal: [
        "#e8faf6",
        "#c9f3e8",
        "#98e3d1",
        "#67d1bb",
        "#41bfa6",
        "#22ab91",
        "#118d78",
        "#097362",
        "#075f52",
        "#064d44",
      ],
    },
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
    respectReducedMotion: true,
    components: {
      Checkbox: { classNames: { input: layout.paletteCheck } },
      Divider: { classNames: { root: layout.paletteDivider } },
      Badge: { classNames: { root: layout.paletteBadge } },
      SegmentedControl: {
        classNames: {
          root: layout.paletteSegment,
          indicator: layout.paletteIndicator,
          label: layout.paletteLabel,
        },
      },
      Switch: {
        classNames: { track: layout.paletteTrack, thumb: layout.paletteThumb },
      },
      NavLink: { classNames: { root: layout.paletteNav } },
      ThemeIcon: { classNames: { root: layout.paletteIcon } },
      Input: { classNames: { input: layout.paletteInput } },
      Paper: { classNames: { root: layout.palettePanel } },
      Button: {
        classNames: { root: layout.paletteButton },
        defaultProps: {
          size: productDesign.density === "compact" ? "xs" : "sm",
        },
      },
      Table: {
        defaultProps: {
          verticalSpacing: productDesign.density === "compact" ? "xs" : "md",
        },
      },
      // Mantine renders a native header inside each portal. Only the page owns a banner.
      ModalHeader: { defaultProps: { role: "presentation" } },
      DrawerHeader: { defaultProps: { role: "presentation" } },
      Modal: {
        defaultProps: {
          transitionProps: {
            duration:
              productDesign.motion === "none" ? 0 : uiTokens.motion.fast,
          },
        },
      },
      Card: {
        classNames: { root: layout.palettePanel },
        defaultProps: {
          withBorder: profile.card.withBorder,
          ...(profile.card.shadow ? { shadow: profile.card.shadow } : {}),
        },
      },
    },
  });
}

export function resolveTheme(id: DesignStyleId) {
  const productDesign = resolveDesign(id);
  return mergeThemeOverrides(
    createAppTheme(id),
    {
      ...(productDesign.radius === "profile"
        ? {}
        : { defaultRadius: productDesign.radius }),
      ...(productDesign.typography === "profile"
        ? {}
        : {
            fontFamily:
              productDesign.typography === "serif"
                ? "Georgia, serif"
                : "system-ui, sans-serif",
          }),
    },
    brandTheme,
  );
}
export const theme = resolveTheme(activeDesignStyle);
