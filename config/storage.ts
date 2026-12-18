import app from "./app.json";
export const storageKey = (name: string) => `${app.storagePrefix}.${name}`;
export const themeKey =
  app.storagePrefix === "template"
    ? "mantine-color-scheme-value"
    : storageKey("theme");
