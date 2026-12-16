export const designStyleIds = [
  "mantine-default",
  "material-inspired",
  "fluent-inspired",
  "minimal-editorial",
] as const;

export type DesignStyleId = (typeof designStyleIds)[number];

type RadiusToken = "xs" | "sm" | "md" | "lg" | "xl";
type ShadowToken = "xs" | "sm" | "md" | "lg" | "xl";
type HeadingWeight = "400" | "500" | "600" | "700";
type Shade = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export type DesignStyleProfile = {
  id: DesignStyleId;
  name: string;
  personality: readonly [string, string, string];
  summary: string;
  primaryColor: string;
  primaryShade: { light: Shade; dark: Shade };
  defaultRadius: RadiusToken;
  fontFamily: string;
  headingWeight: HeadingWeight;
  card: { withBorder: boolean; shadow?: ShadowToken };
  guidance: readonly string[];
};

// Switch the active visual direction by changing this ID. The profile feeds the
// Mantine theme; structural patterns, accessibility and UX rules stay unchanged.
export const activeDesignStyle: DesignStyleId = "mantine-default";

export const designStyleProfiles: Record<DesignStyleId, DesignStyleProfile> = {
  "mantine-default": {
    id: "mantine-default",
    name: "Mantine default",
    personality: ["calm", "precise", "approachable"],
    summary:
      "The starter default: blue primary, 8px control radius and flat bordered cards.",
    primaryColor: "blue",
    primaryShade: { light: 8, dark: 8 },
    defaultRadius: "md",
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    headingWeight: "600",
    card: { withBorder: true },
    guidance: [
      "Use bordered cards without custom shadows.",
      "Keep standard density and Mantine blue as the primary action color.",
    ],
  },
  "material-inspired": {
    id: "material-inspired",
    name: "Material-inspired",
    personality: ["confident", "tactile", "systematic"],
    summary:
      "Elevated surfaces, larger rounded geometry, indigo primary and tonal Mantine variants.",
    primaryColor: "indigo",
    primaryShade: { light: 7, dark: 7 },
    defaultRadius: "lg",
    fontFamily:
      '"Roboto", "Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, Helvetica, Arial, sans-serif',
    headingWeight: "600",
    card: { withBorder: false, shadow: "sm" },
    guidance: [
      "Let cards carry elevation with the profile shadow instead of borders.",
      "Use filled primary, light tonal secondary and text actions to express hierarchy.",
      "Do not add Material packages, ripple layers or component libraries without an explicit project decision and ADR.",
    ],
  },
  "fluent-inspired": {
    id: "fluent-inspired",
    name: "Fluent-inspired",
    personality: ["focused", "crisp", "productive"],
    summary:
      "Compact 4px geometry, subtle border plus small shadow, system/UI typography and blue primary.",
    primaryColor: "blue",
    primaryShade: { light: 7, dark: 6 },
    defaultRadius: "sm",
    fontFamily:
      '"Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif',
    headingWeight: "600",
    card: { withBorder: true, shadow: "xs" },
    guidance: [
      "Prefer crisp 4px controls and compact surfaces for dense productivity views.",
      "Keep borders visible and add only the profile's subtle shadow.",
    ],
  },
  "minimal-editorial": {
    id: "minimal-editorial",
    name: "Minimal editorial",
    personality: ["calm", "editorial", "restrained"],
    summary:
      "Square-ish 2px geometry, serif typography, flat bordered cards and restrained blue primary.",
    primaryColor: "blue",
    primaryShade: { light: 9, dark: 7 },
    defaultRadius: "xs",
    fontFamily: 'Georgia, "Times New Roman", Times, serif',
    headingWeight: "700",
    card: { withBorder: true },
    guidance: [
      "Keep composition spacious and restrained; let content and typography lead.",
      "Use flat bordered surfaces without shadows and avoid decorative accents.",
    ],
  },
};
