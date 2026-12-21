import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync, gunzipSync } from "node:zlib";

export const bundle = ".agents/skills/references.gz";
const root = fileURLToPath(new URL("../../", import.meta.url));
export const detailed = (file) =>
  /^\.agents\/skills\/[\w-]+\/references\/(?!index\.md$)[\w./-]+\.md$/.test(
    file,
  ) && !file.split("/").includes("..");

export function pack(entries) {
  return gzipSync(JSON.stringify(Object.fromEntries(entries)), { level: 9 });
}
let catalog;
export function loadReferences() {
  if (catalog) return catalog;
  const archive = path.join(root, bundle);
  const entries = fs.existsSync(archive)
    ? Object.entries(
        JSON.parse(
          gunzipSync(fs.readFileSync(archive), {
            maxOutputLength: 32 * 1024 * 1024,
          }),
        ),
      )
    : [];
  for (const [file, text] of entries) {
    if (
      !detailed(file) ||
      typeof text !== "string" ||
      fs.existsSync(path.join(root, file))
    )
      throw Error("Invalid or duplicate skill reference " + file);
  }
  catalog = new Map(entries);
  return catalog;
}
if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const file = ".agents/skills/" + process.argv[2];
  if (
    !detailed(file) &&
    !/^\.agents\/skills\/[\w-]+\/references\/index\.md$/.test(file)
  )
    throw Error("Supply <skill>/references/<topic>.md");
  process.stdout.write(
    loadReferences().get(file) ??
      fs.readFileSync(path.join(root, file), "utf8"),
  );
}
