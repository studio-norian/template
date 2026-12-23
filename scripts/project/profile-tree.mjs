import { workspaceEntries, productEntry } from "./transform.mjs";
// Materialize only generated overrides in an isolated Git index. Read tag data
// through Git plumbing. Never import modules or Prettier config from a tag.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { format } from "prettier";
import { register } from "./registry.mjs";
import { compose } from "./compose.mjs";
import { bundle, detailed, pack } from "../../.agents/scripts/references.mjs";
import { safe } from "../template/ownership.mjs";
import { selectFiles } from "./modules.mjs";
import { json, encode } from "./files.mjs";
import { identity, capabilities } from "./config.mjs";
const [ref, serialized] = process.argv.slice(2);
const supplied = serialized ? JSON.parse(serialized) : null;
const app = {
  ...identity.parse(supplied ?? json("config/app.json")),
  ...capabilities.parse(supplied ?? json("config/capabilities.json")),
  motion: Boolean(json("package.json").dependencies?.motion),
  mode:
    supplied?.mode ??
    (fs.existsSync("testing/example-audit.mjs") ? "example" : "clean"),
};
const git = (args, input) =>
  execFileSync("git", args, {
    encoding: "utf8",
    input,
    maxBuffer: 16 * 1024 * 1024,
  });
const changes = new Map();
const read = (f) => changes.get(f) ?? git(["show", ref + ":" + f]);
const all = JSON.parse(read("starter/distribution.json"));
const selected = new Set(selectFiles(all, app));
// Rebuild the compact catalog from blobs without executing release scripts.
if (all.includes(".agents/scripts/references.mjs")) {
  const names = all.filter(detailed);
  const blobs = execFileSync("git", ["cat-file", "--batch"], {
    input: names.map((f) => ref + ":" + f + "\n").join(""),
    maxBuffer: 32 * 1024 * 1024,
  });
  let cursor = 0;
  const entries = names.map((file) => {
    const end = blobs.indexOf(10, cursor);
    const match = blobs.toString("ascii", cursor, end).match(/ blob (\d+)$/);
    if (!match) throw Error("Missing reference " + file);
    cursor = end + 1 + Number(match[1]);
    const body = blobs
      .toString("utf8", end + 1, cursor)
      .replaceAll("\r\n", "\n");
    cursor++;
    return [file, body];
  });
  changes.set(bundle, pack(entries));
} else {
  for (const f of all) if (detailed(f)) selected.add(f);
}
// Pre-tour releases already reference the product and must retain their exact blobs.
for (const file of workspaceEntries.keys()) {
  if (!selected.has(file)) continue;
  const source = read(file);
  const entry = productEntry(file, source);
  if (entry !== source) changes.set(file, entry);
}
const manifest = compose(app, {
  read,
  write: (f, data) =>
    changes.set(
      f,
      typeof data === "string" || Buffer.isBuffer(data) ? data : encode(data),
    ),
  available: (p) => [...selected].some((f) => f === p || f.startsWith(p + "/")),
});
// Register only the release's selected locales and views. A downstream
// checkout can have a different route tree and extra translation namespaces.
const registration = new Map([
  ["config/views.json", read("config/views.json")],
]);
for (const file of selected)
  if (file.startsWith("lib/i18n/locales/") && file.endsWith(".json"))
    registration.set(file, read(file));
register(registration, undefined, []);
for (const [file, data] of registration)
  if (file.endsWith(".ts")) changes.set(file, data);
if (supplied) {
  // Compare the generated lock with the product version, even on a host without Rust.
  const lock = "src-tauri/Cargo.lock";
  if (selected.has(lock))
    changes.set(
      lock,
      read(lock).replace(
        /(name = "app"\nversion = ")[^"]+/,
        (_, prefix) => prefix + app.version,
      ),
    );
  for (const [file, keys] of [
    [
      "config/app.json",
      [
        "name",
        "slug",
        "identifier",
        "version",
        "defaultLanguage",
        "storagePrefix",
      ],
    ],
    [
      "config/capabilities.json",
      ["platforms", "firebase", "sqlite", "notifications"],
    ],
  ]) {
    const defaults = JSON.parse(read(file));
    for (const key of keys) {
      if (key === "notifications" && !Object.hasOwn(defaults, key)) continue;
      if (app[key] !== undefined) defaults[key] = app[key];
    }
    changes.set(file, encode(defaults));
  }
}
fs.mkdirSync("node_modules/.cache", { recursive: true });
const temp = fs.mkdtempSync(path.resolve("node_modules/.cache/profile-"));
try {
  process.env.GIT_INDEX_FILE = path.join(temp, "index");
  git(["read-tree", ref]);
  const removed = all.filter((file) => !selected.has(file));
  if (!removed.every(safe)) throw Error("Invalid module path");
  if (removed.length)
    git(
      ["update-index", "--force-remove", "-z", "--stdin"],
      removed.join("\0") + "\0",
    );
  for (const [f, data] of changes) {
    if (
      !manifest.sync.some((p) => f === p || f.startsWith(p + "/")) &&
      !workspaceEntries.has(f) &&
      f !== "README.md" &&
      f !== "src-tauri/Cargo.lock" &&
      !f.startsWith(".agents/state/") &&
      !f.startsWith("config/") &&
      !f.startsWith("lib/i18n/locales/") &&
      f !== "features/settings/components/push-settings.tsx" &&
      f !== "features/home/components/home-view.tsx"
    )
      continue;
    const content =
      f === "README.md" || /\.(json|yml|tsx?)$/.test(f)
        ? await format(data, { filepath: f, proseWrap: "preserve" })
        : data;
    const oid = git(["hash-object", "-w", "--stdin"], content).trim();
    git(["update-index", "--add", "--cacheinfo", "100644", oid, f]);
  }
  process.stdout.write(git(["write-tree"]).trim());
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
