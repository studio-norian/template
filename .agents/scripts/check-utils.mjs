import { loadReferences } from "./references.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { anchors, withoutFences } from "./markdown-anchors.mjs";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const relative = (file) => path.relative(root, path.resolve(root, file)).replaceAll("\\","/");
export const read = (file) => loadReferences().get(relative(file)) ?? fs.readFileSync(path.resolve(root,file), "utf8");
export const exists = (file) => loadReferences().has(relative(file)) || fs.existsSync(path.resolve(root, file));
const ignored = new Set([".git", "node_modules", ".next", "out", "target", "gen", "playwright-report", "test-results"]);
export function files(directory = ".") {
  if (!exists(directory)) return [];
  const disk = fs.readdirSync(path.join(root, directory), { withFileTypes: true }).flatMap((entry) => {
    // Keep logical resource paths portable for Markdown links and index matching.
    const file = path.posix.join(directory, entry.name);
    if (entry.isSymbolicLink() || ignored.has(entry.name)) return [];
    return entry.isDirectory() ? files(file) : [file];
  });
  if (directory === ".agents/skills") disk.push(...loadReferences().keys());
  return disk;
}

export function check(name, action) {
  const errors = [];
  const fail = (file, message) => errors.push(`${file}: ${message}`);
  try { action(fail); } catch (error) { fail(name, error.message); }
  for (const error of errors) console.error(error);
  console.log(`${name}: ${errors.length ? `${errors.length} error(s)` : "OK"}`);
  process.exitCode = errors.length ? 1 : 0;
}

export const prose = withoutFences;
const anchorCache = new Map();
const upstreamSnapshot = (file) => /\.agents\/skills\/use-mantine\/references\/(?:upstream|ui)\//.test(file.replaceAll("\\", "/"));
export function checkLinks(file, text, fail) {
  const body = prose(text).replace(/`+[^`\n]*`+/g, "");
  const targets = [
    ...[...body.matchAll(/\]\(<?([^\s)>]+)>?(?:\s+"[^"]*")?\)/g)].map((m) => m[1]),
    ...[...body.matchAll(/^\s*\[[^\]]+\]:\s*<?([^\s>]+)>?/gm)].map((m) => m[1]),
  ];
  for (const target of targets) {
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(target)) continue;
    let local, fragment;
    try {
      local = decodeURIComponent(target.split(/[?#]/)[0]);
      fragment = decodeURIComponent(target.includes("#") ? target.slice(target.indexOf("#") + 1) : "");
    }
    catch { fail(file, `invalid URL encoding: ${target}`); continue; }
    const resolved = local ? path.resolve(root, path.dirname(file), local) : path.resolve(root, file);
    if (!exists(resolved)) { fail(file, `missing link target: ${target}`); continue; }
    if (fragment && resolved.endsWith(".md") && !upstreamSnapshot(file) && !upstreamSnapshot(resolved)) {
      if (!anchorCache.has(resolved)) anchorCache.set(resolved, anchors(read(resolved)));
      if (!anchorCache.get(resolved).has(fragment)) fail(file, `missing heading/anchor: ${target}; update the link or target heading`);
    }
  }
}

export function checkIndexed(file, section, fail, expected = []) {
  const index = read("AGENTS.md").split(new RegExp(`^## ${section}[^\\n]*$`, "m"))[1]?.split(/^## /m)[0] ?? "";
  const rows = index.split("\n").filter((line) => line.startsWith("|") && line.includes(`](${file})`));
  const row = rows[0];
  if (!row) { fail(file, `missing entry in root ${section}`); return; }
  if (rows.length > 1) fail(file, `duplicate entry in root ${section}; keep one routing entry`);
  const cells = row.split("|").slice(1, -1).map((cell) => cell.trim());
  if (!cells.at(-1) || placeholder.test(cells.at(-1))) fail(file, "index entry needs a concrete read condition");
  for (const value of expected) if (!cells.includes(value)) fail(file, `index must include ${value}`);
}

export const placeholder = /\b(?:TODO|FIXME|TBD|YYYY-MM-DD|ADR-NNNN)\b|<(?:skill-id|Skill Title|Decision title|Required input|One clear|Affected architectural)[^>]*>/i;
