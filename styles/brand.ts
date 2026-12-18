import type { MantineThemeOverride, MantineColorScheme } from "@mantine/core";
import { productDesign } from "./style-profiles";
import settings from "@/config/brand.json";
export const brandTheme: MantineThemeOverride = settings.theme;
export const initialScheme: MantineColorScheme =
  settings.scheme === "dark" || settings.scheme === "light"
    ? settings.scheme
    : productDesign.appearance;
