import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const manifest = path.join(root, "starter/distribution.json");
export function distributable(file) {
  return (
    typeof file === "string" &&
    file !== ".github/renovate.json" &&
    file !== ".github/workflows/publish.yml" &&
    file.length > 0 &&
    !file.includes("\\") &&
    !file.includes(":") &&
    !file
      .split("/")
      .some(
        (p) =>
          ["", ".", "..", ".git", "node_modules"].includes(p) ||
          (p.startsWith(".env") && file !== ".env.example"),
      ) &&
    !/^(starter\/|\.template\/history\/|\.template-sync\.json$|\.next\/|out\/|src-tauri\/target\/)|\.(pem|p12|p8|keystore|jks|mobileprovision|log)$/i.test(
      file,
    )
  );
}

export function distribution(
  list = JSON.parse(fs.readFileSync(manifest, "utf8")),
) {
  if (
    !Array.isArray(list) ||
    !list.length ||
    list.length !== new Set(list).size
  )
    throw Error("Invalid distribution inventory");
  const base = fs.realpathSync(root);
  for (const f of list) {
    if (!distributable(f)) throw Error("Unsafe distribution entry " + f);
    const src = path.join(base, f);
    if (!fs.lstatSync(src).isFile() || fs.realpathSync(src) !== src)
      throw Error("Expected a regular source file " + f);
  }
  return list;
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  if (!process.argv[2]) {
    console.log(distribution().length, "distribution files validated");
    process.exit(0);
  }
  if (!["--index", "--write"].includes(process.argv[2]))
    throw Error("Choose --index or --write");
  const indexed = execFileSync("git", ["ls-files", "--cached", "-z"], {
    cwd: root,
    encoding: "utf8",
  })
    .split("\0")
    .filter(distributable)
    .sort();
  if (process.argv[2] === "--write") {
    // Staged additions must be reviewed before release. Never discover untracked paths.
    distribution(indexed);
    fs.writeFileSync(manifest, JSON.stringify(indexed, null, 2) + "\n");
  }
  const current = distribution();
  if (JSON.stringify(indexed) !== JSON.stringify(current))
    throw Error(
      "Index and distribution differ. Review staged paths before refreshing the inventory.",
    );
  console.log(current.length, "distribution files");
}
