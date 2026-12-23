import type { MantineThemeOverride, MantineColorScheme } from "@mantine/core";
import { productDesign } from "./style-profiles";
import settings from "@/config/brand.json";
import { brandThemeSchema } from "./profile-ids.mjs";

export const brandTheme: MantineThemeOverride = {
  ...brandThemeSchema.parse(settings.theme),
  // Add product-specific Mantine overrides here. Use classNames for CSS Module slots.
};

export const initialScheme: MantineColorScheme =
  settings.scheme === "dark" || settings.scheme === "light"
    ? settings.scheme
    : productDesign.appearance;
