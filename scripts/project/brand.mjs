import { parseArgs } from "node:util";
import {
  readFileSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  readdirSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
import { z } from "zod";
import { primaryShadeSchema } from "../../styles/profile-ids.mjs";
import path from "node:path";
import { apply, json, read } from "./files.mjs";
const { values } = parseArgs({
  args: process.argv.slice(3),
  options: { "dry-run": { type: "boolean" } },
});
if (!["icons", "check"].includes(process.argv[2]))
  throw Error("Choose icons or check");
const brand = json("config/brand.json");
z.object({
  shortName: z.string(),
  description: z.string(),
  showLogo: z.boolean(),
  scheme: z.enum(["light", "dark", "auto"]),
  theme: z
    .object({
      primaryShade: primaryShadeSchema.optional(),
      primaryColor: z.string().min(1).optional(),
      fontFamily: z.string().min(1).optional(),
      colors: z.record(z.string(), z.array(z.string()).length(10)).optional(),
    })
    .passthrough(),
}).parse(brand);
for (const f of ["logo.svg", "logo-dark.svg"])
  if (!/<svg\b/.test(read("public/brand/" + f))) throw Error("Invalid " + f);
const icon = "public/brand/icon.png";
const data = readFileSync(icon);
if (
  data.toString("hex", 0, 8) !== "89504e470d0a1a0a" ||
  !data.readUInt32BE(16) ||
  data.readUInt32BE(16) !== data.readUInt32BE(20)
)
  throw Error("Provide a square PNG");
if (process.argv[2] === "icons") {
  const plan = new Map();
  mkdirSync("node_modules/.cache", { recursive: true });
  const tmp = mkdtempSync(path.resolve("node_modules/.cache/icons-"));
  try {
    execFileSync(
      process.execPath,
      ["node_modules/@tauri-apps/cli/tauri.js", "icon", icon, "--output", tmp],
      { stdio: "inherit" },
    );
    const destinations = {
      android: "src-tauri/gen/android/app/src/main/res",
      ios: "src-tauri/gen/apple/Assets.xcassets/AppIcon.appiconset",
    };
    for (const entry of readdirSync(tmp, {
      recursive: true,
      withFileTypes: true,
    })) {
      if (!entry.isFile()) continue;
      const source = path.join(entry.parentPath, entry.name);
      const [platform, ...rest] = path.relative(tmp, source).split(path.sep);
      const target = Object.hasOwn(destinations, platform)
        ? path.posix.join(destinations[platform], ...rest)
        : path.posix.join("src-tauri/icons", platform, ...rest);
      plan.set(target, readFileSync(source));
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><image width="64" height="64" href="data:image/png;base64,' +
    data.toString("base64") +
    '"/></svg>\n';
  plan.set("app/icon.svg", svg);
  await apply(plan, !values["dry-run"]);
}
console.log("Brand assets OK");
