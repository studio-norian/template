import { z } from "zod";
import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { chromium } from "@playwright/test";
export const targets = ["web", "macos", "windows", "linux", "android", "ios"];
export const identity = z
  .object({
    name: z.string().regex(/^\p{L}[\p{L}\p{M}0-9 -]{0,59}$/u),
    identifier: z.string().regex(/^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*){2,}$/),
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
