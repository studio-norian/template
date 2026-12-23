import { z } from "zod";
import { existsSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { chromium } from "@playwright/test";
// The CSS catalog owns the IDs. Keep configuration independent of React.
export function paletteNames() {
  const css = readFileSync(
    new URL("../../styles/palettes.css", import.meta.url),
    "utf8",
  );
  return [
    "default",
    ...new Set(
      Array.from(
        css.matchAll(/\[data-palette="([a-z0-9-]+)"\]/g),
        (match) => match[1],
      ),
    ),
  ];
}
export function validatePalette(name) {
  if (!paletteNames().includes(name))
    throw Error("Unknown palette. Run project:configure -- --list-palettes");
  return name;
}
export const targets = ["web", "macos", "windows", "linux", "android", "ios"];
const reserved = new Set(
  "abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while true false null as fun in is object typealias typeof val var when".split(
    " ",
  ),
);
export const productName = z
  .string()
  .regex(
    /^\p{L}[\p{L}\p{M}0-9 -]{0,59}$/u,
    "Name must start with a letter and contain up to 60 letters, digits, spaces or hyphens.",
  );
export const packageIdentifier = z
  .string()
  .max(255)
  .regex(
    /^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*){2,}$/,
    "Use a lowercase reverse-domain identifier with at least three segments.",
  )
  .refine(
    (id) => !id.split(".").some((part) => reserved.has(part)),
    "Avoid Java or Kotlin keywords in the identifier.",
  );
export const identity = z
  .object({
    name: productName,
    identifier: packageIdentifier,
    version: z.string().regex(/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/),
    slug: z.string().regex(/^[a-z][a-z0-9-]*$/),
    storagePrefix: z.string().min(1),
    defaultLanguage: z.string().min(2),
  })
  .passthrough();
export const capabilities = z
  .object({
    platforms: z
      .array(z.enum(targets))
      .nonempty()
      .refine((v) => new Set(v).size === v.length),
    firebase: z.boolean(),
    sqlite: z.boolean(),
    notifications: z.boolean().optional(),
  })
  .refine((c) => !c.sqlite || native(c), "SQLite requires a native platform");
export function native(c) {
  return c.platforms.some((p) => p !== "web");
}
export function prerequisites(c) {
  const errors = [];
  const [major, minor] = process.versions.node.split(".").map(Number);
  if (!((major === 24 && minor >= 15) || major >= 26))
    errors.push("Node 24.15+ (24.x) or 26+");
  for (const tool of [
    "git",
    "npm",
    ...(native(c) ? ["cargo", "rustc", "cargo-clippy", "rustfmt"] : []),
  ])
    if (
      spawnSync(tool, ["--version"], { shell: process.platform === "win32" })
        .status !== 0
    )
      errors.push(tool);
  if (!existsSync(chromium.executablePath()))
    errors.push("Playwright Chromium (npx playwright install chromium)");
  if (errors.length) throw Error("Missing prerequisites: " + errors.join(", "));
}

export function validateFeatureName(id, route = id) {
  if (
    ![id, route].every((x) => x && /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(x)) ||
    ["constructor", "prototype", "app", "api", "preferences", "theme"].includes(
      id,
    )
  )
    throw Error(
      "Use a non-reserved lowercase kebab-case feature name and route",
    );
}
