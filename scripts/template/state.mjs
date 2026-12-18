import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { safe } from "./ownership.mjs";
export const digest = (value) =>
  createHash("sha256").update(value).digest("hex");
export function readJSON(root, file, fallback) {
  const target = path.join(root, file);
  if (!fs.existsSync(target)) return fallback;
  return JSON.parse(fs.readFileSync(target, "utf8"));
}
export function writeJSON(root, file, value) {
  root = path.resolve(root);
  if (!safe(file)) throw Error("Unsafe metadata path");
  const target = path.join(root, file);
  for (let p = target; p !== root; p = path.dirname(p)) {
    if (fs.lstatSync(p, { throwIfNoEntry: false })?.isSymbolicLink())
      throw Error("Symlink in metadata path " + file);
  }
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, JSON.stringify(value, null, 2) + "\n");
}
export function treeIndex(git, ref) {
  const files = new Map();
  for (const row of git("ls-tree", "-r", "-z", ref)
    .split("\0")
    .filter(Boolean)) {
    const [info, ...parts] = row.split("\t"),
      file = parts.join("\t");
    const [mode, type, oid] = info.split(" ");
    files.set(file, { mode, type, oid });
  }
  return files;
}
export function classify(base, local, next) {
  if (base === next) return local === base ? "unchanged" : "customized";
  if (local === next) return "identical";
  if (local === base) return !next ? "remove" : base ? "update" : "add";
  if (!local) return "deleted-locally";
  if (!base) return "collision";
  if (!next) return "modified-retirement";
  return "diverged";
}
