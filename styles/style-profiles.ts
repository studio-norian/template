import design from "@/config/design.json";
import { z } from "zod";
export const designStyleIds = [
  "mantine-default",
  "professional",
  "enterprise-dense",
  "minimal",
  "editorial",
  "consumer",
  "premium",
  "mobile-first",
  "dashboard",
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

const options = z
  .object({
    profile: z.enum(designStyleIds),
    density: z.enum(["profile", "compact", "comfortable", "relaxed"]),
    navigation: z.enum(["profile", "compact", "sidebar"]),
    typography: z.enum(["profile", "system", "serif"]),
    radius: z.enum(["profile", "xs", "sm", "md", "lg", "xl"]),
    motion: z.enum(["subtle", "none"]),
    appearance: z.enum(["auto", "light", "dark"]),
  })
  .strict()
  .parse(design);
export const activeDesignStyle = options.profile;
const legacy = {
  "mantine-default": {
    id: "mantine-default",
    name: "Mantine default",
    personality: ["calm", "precise", "approachable"],
    summary:
      "Classic blue primary, 8px control radius and flat bordered cards.",
    primaryColor: "blue",
    primaryShade: { light: 8, dark: 8 },
    defaultRadius: "md",
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    headingWeight: "600",
    card: { withBorder: true },
    guidance: [
      "Use bordered cards without custom shadows.",
      "Keep the primary action distinct from neutral secondary actions.",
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
    primaryShade: { light: 8, dark: 8 },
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
    primaryShade: { light: 9, dark: 8 },
    defaultRadius: "xs",
    fontFamily: 'Georgia, "Times New Roman", Times, serif',
    headingWeight: "700",
    card: { withBorder: true },
    guidance: [
      "Keep composition spacious and restrained; let content and typography lead.",
      "Use flat bordered surfaces without shadows and avoid decorative accents.",
    ],
  },
} as const satisfies Record<string, DesignStyleProfile>;
const products = [
  [
    "professional",
    "mantine-default",
    "teal",
    "comfortable",
    "sidebar",
    "Manage daily tasks with a restrained accent and clear section rhythm.",
  ],
  [
    "enterprise-dense",
    "fluent-inspired",
    "blue",
    "compact",
    "sidebar",
    "Keep filters near results and numbers aligned.",
  ],
  [
    "minimal",
    "minimal-editorial",
    "gray",
    "comfortable",
    "compact",
    "Give one task the full reading column.",
  ],
  [
    "editorial",
    "minimal-editorial",
    "indigo",
    "relaxed",
    "compact",
    "Lead with a short headline and readable long-form text.",
  ],
  [
    "consumer",
    "material-inspired",
    "violet",
    "comfortable",
    "compact",
    "Use a clear first action and progressive disclosure.",
  ],
  [
    "premium",
    "minimal-editorial",
    "dark",
    "relaxed",
    "sidebar",
    "Pair restrained type with a single purposeful image.",
  ],
  [
    "mobile-first",
    "material-inspired",
    "teal",
    "comfortable",
    "compact",
    "Keep touch controls reachable and open detail separately.",
  ],
  [
    "dashboard",
    "fluent-inspired",
    "indigo",
    "compact",
    "sidebar",
    "Place filters above linked comparisons with tabular figures.",
  ],
] as const;
export const designStyleProfiles: Record<DesignStyleId, DesignStyleProfile> = {
  ...legacy,
  professional: fromProduct(products[0]),
  "enterprise-dense": fromProduct(products[1]),
  minimal: fromProduct(products[2]),
  editorial: fromProduct(products[3]),
  consumer: fromProduct(products[4]),
  premium: fromProduct(products[5]),
  "mobile-first": fromProduct(products[6]),
  dashboard: fromProduct(products[7]),
};
function fromProduct([
  id,
  base,
  primaryColor,
  density,
  navigation,
  summary,
]: (typeof products)[number]): DesignStyleProfile {
  return {
    ...legacy[base],
    id,
    name: id,
    primaryColor,
    summary,
    personality: [id, density, navigation],
    guidance: [summary, ...legacy[base].guidance],
  };
}
export function resolveDesign(profile: DesignStyleId) {
  const selected = products.find(([id]) => id === profile);
  return {
    ...options,
    profile,
    density:
      options.density === "profile"
        ? (selected?.[3] ?? "comfortable")
        : options.density,
    navigation:
      options.navigation === "profile"
        ? (selected?.[4] ?? "sidebar")
        : options.navigation,
  };
}
export const productDesign = resolveDesign(activeDesignStyle);
