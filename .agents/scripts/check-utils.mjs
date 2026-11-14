import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
export const exists = (file) => fs.existsSync(path.resolve(root, file));
const ignored = new Set([".git", "node_modules", ".next", "out", "target", "gen"]);
export function files(directory = ".") {
  if (!exists(directory)) return [];
  return fs.readdirSync(path.join(root, directory), { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    if (entry.isSymbolicLink() || ignored.has(entry.name)) return [];
    return entry.isDirectory() ? files(file) : [file];
  });
}

export function check(name, action) {
  const errors = [];
  const fail = (file, message) => errors.push(`${file}: ${message}`);
  try { action(fail); } catch (error) { fail(name, error.message); }
  for (const error of errors) console.error(error);
  console.log(`${name}: ${errors.length ? `${errors.length} error(s)` : "OK"}`);
  process.exitCode = errors.length ? 1 : 0;
}

export const prose = (text) => text.replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1\s*$/gm, "");
export function checkLinks(file, text, fail) {
  const body = prose(text).replace(/`+[^`\n]*`+/g, "");
  const targets = [
    ...[...body.matchAll(/\]\(<?([^\s)>]+)>?(?:\s+"[^"]*")?\)/g)].map((m) => m[1]),
    ...[...body.matchAll(/^\s*\[[^\]]+\]:\s*<?([^\s>]+)>?/gm)].map((m) => m[1]),
  ];
  for (const target of targets) {
    if (/^(?:[a-z][a-z\d+.-]*:|#|\/\/)/i.test(target)) continue;
    let local;
    try { local = decodeURIComponent(target.split(/[?#]/)[0]); }
    catch { fail(file, `invalid URL encoding: ${target}`); continue; }
    if (!local) continue;
    const resolved = path.resolve(root, path.dirname(file), local);
    if (!fs.existsSync(resolved)) fail(file, `missing link target: ${target}`);
  }
}

export function checkIndexed(file, section, fail, expected = []) {
  const index = read("AGENTS.md").split(new RegExp(`^## ${section}[^\\n]*$`, "m"))[1]?.split(/^## /m)[0] ?? "";
  const row = index.split("\n").find((line) => line.startsWith("|") && line.includes(`](${file})`));
  if (!row) { fail(file, `missing entry in root ${section}`); return; }
  const cells = row.split("|").slice(1, -1).map((cell) => cell.trim());
  if (!cells.at(-1)) fail(file, "index entry needs a read condition");
  for (const value of expected) if (!cells.includes(value)) fail(file, `index must include ${value}`);
}

export const placeholder = /\b(?:TODO|FIXME|TBD|YYYY-MM-DD|ADR-NNNN)\b|<(?:skill-id|Skill Title|Decision title|Required input|One clear|Affected architectural)[^>]*>/i;
