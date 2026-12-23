import { z } from "zod";
// Shared by the Node initializer and the app. Keep this catalog independent of user configuration.
export const products = /** @type {const} */ ([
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
]);

export const designStyleIds = /** @type {const} */ ([
  "mantine-default",
  ...products.map(([id]) => id),
  "material-inspired",
  "fluent-inspired",
  "minimal-editorial",
]);

export const designSchema = z
  .object({
    profile: z.enum(designStyleIds),
    density: z.enum(["profile", "compact", "comfortable", "relaxed"]),
    navigation: z.enum(["profile", "compact", "sidebar"]),
    typography: z.enum(["profile", "system", "serif"]),
    radius: z.enum(["profile", "xs", "sm", "md", "lg", "xl"]),
    motion: z.enum(["subtle", "none"]),
    appearance: z.enum(["auto", "light", "dark"]),
  })
  .strict();

// JSON imports widen shade literals to number. Parse at both entry points.
const shade = z.literal(/** @type {const} */ ([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]));
export const primaryShadeSchema = z.union([
  shade,
  z.strictObject({ light: shade, dark: shade }),
]);

// A JSON array widens to string[]. Parse the ten shades into a Mantine tuple.
const tone = z.string().trim().min(1);
const noInline = {
  style: z.never().optional(),
  styles: z.never().optional(),
  sx: z.never().optional(),
  css: z.never().optional(),
  vars: z.never().optional(),
};
export const brandThemeSchema = z.looseObject({
  primaryShade: primaryShadeSchema.optional(),
  primaryColor: tone.optional(),
  fontFamily: tone.optional(),
  colors: z
    .record(
      z.string().regex(/^[a-zA-Z][a-zA-Z0-9_-]*$/),
      z.tuple([tone, tone, tone, tone, tone, tone, tone, tone, tone, tone]),
    )
    .optional(),
  components: z
    .record(
      z.string(),
      z.looseObject({
        ...noInline,
        defaultProps: z.looseObject(noInline).optional(),
      }),
    )
    .optional(),
});
