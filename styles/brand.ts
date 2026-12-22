import type { MantineThemeOverride, MantineColorScheme } from "@mantine/core";
import { productDesign } from "./style-profiles";
import settings from "@/config/brand.json";
import { primaryShadeSchema } from "./profile-ids.mjs";
const {
  primaryShade,
  ...overrides
}: typeof settings.theme & { primaryShade?: unknown } = settings.theme;
export const brandTheme: MantineThemeOverride =
  primaryShade === undefined
    ? overrides
    : { ...overrides, primaryShade: primaryShadeSchema.parse(primaryShade) };
export const initialScheme: MantineColorScheme =
  settings.scheme === "dark" || settings.scheme === "light"
    ? settings.scheme
    : productDesign.appearance;
