import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { z } from "zod";
import { json, read } from "./files.mjs";
const brand = json("config/brand.json");
z.object({
  shortName: z.string(),
  description: z.string(),
  showLogo: z.boolean(),
  scheme: z.enum(["light", "dark", "auto"]),
  theme: z
    .object({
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
  if (existsSync("node_modules/@tauri-apps/cli/tauri.js"))
    execFileSync(
      process.execPath,
      ["node_modules/@tauri-apps/cli/tauri.js", "icon", icon],
      { stdio: "inherit" },
    );
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><image width="64" height="64" href="data:image/png;base64,' +
    data.toString("base64") +
    '"/></svg>\n';
  const { apply } = await import("./files.mjs");
  await apply(new Map([["app/icon.svg", svg]]), true);
}
console.log("Brand assets OK");
