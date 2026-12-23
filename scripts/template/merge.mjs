import { isDeepStrictEqual as same } from "node:util";
import { mergeIndex } from "./resources.mjs";
const object = (v) => v && typeof v === "object" && !Array.isArray(v);
const coreFields = new Set([
  "name",
  "version",
  "private",
  "description",
  "author",
  "license",
  "repository",
  "homepage",
]);
function combine(a, b, c, keys, file, review) {
  if (file === "package.json" && keys.length === 1 && coreFields.has(keys[0]))
    return b;
  if (same(b, c) || same(a, c)) return b;
  if (same(a, b) && !(object(b) && object(c))) {
    if (
      keys.length === 2 &&
      ["dependencies", "devDependencies"].includes(keys[0]) &&
      typeof a === "string" &&
      typeof c === "string"
    ) {
      const old = a.match(/^(\d+)\.(\d+)\.(\d+)$/),
        next = c.match(/^(\d+)\.(\d+)\.(\d+)$/);
      if (
        old &&
        next &&
        [1, 2, 3].map((i) => Number(next[i]) - Number(old[i])).find((n) => n) <
          0
      )
        throw Error("Dependency downgrade " + keys.join("."));
    }
    return c;
  }
  if (object(b) && object(c) && (a === undefined || object(a))) {
    return Object.fromEntries(
      [...new Set([...Object.keys(b), ...Object.keys(c)])]
        .map((k) => [
          k,
          combine(a?.[k], b[k], c[k], [...keys, k], file, review),
        ])
        .filter(([, v]) => v !== undefined),
    );
  }
  if (
    Array.isArray(a) &&
    Array.isArray(b) &&
    Array.isArray(c) &&
    [
      "permissions",
      "sync",
      "local",
      "seed",
      "regenerate",
      "structured",
      "managed",
      "retired",
      "manual",
    ].includes(keys.at(-1)) &&
    [...a, ...b, ...c].every((x) => typeof x === "string")
  ) {
    if (keys.at(-1) === "permissions" && c.some((x) => !a.includes(x)))
      throw Error("Review added permissions");
    return [
      ...new Set([
        ...b.filter((x) => !a.includes(x) || c.includes(x)),
        ...c.filter((x) => !a.includes(x)),
      ]),
    ];
  }
  // A retired or customized command should not discard unrelated dependency updates.
  if (
    review &&
    file === "package.json" &&
    keys.length === 2 &&
    keys[0] === "scripts"
  ) {
    review(keys.join("."));
    return b;
  }
  throw Error("Both sides changed " + keys.join("."));
}
// Preserve original TOML lines and comments. Reject ambiguous or multiline edits.
function cargoMap(text) {
  let section = "";
  const values = new Map();
  const sections = new Set();
  for (const line of text.split("\n")) {
    if (!line.trim() || line.trimStart().startsWith("#")) continue;
    if (/^\[[\w.-]+\]$/.test(line)) {
      if (sections.has(line)) throw Error("Review duplicate Cargo section");
      sections.add(line);
      section = line;
      continue;
    }
    const pair = line.match(/^([\w-]+)\s*=\s*(.+)$/);
    if (!pair || /[{[,]\s*$/.test(line) || values.has(section + pair[1]))
      throw Error("Review non-scalar Cargo edits");
    values.set(section + pair[1], line);
  }
  return values;
}
function cargo(a, b, c) {
  const [old, local, next] = [a, b, c].map(cargoMap);
  const lines = b.split("\n");
  for (const k of new Set([...old.keys(), ...next.keys()])) {
    if (
      old.get(k) === next.get(k) ||
      local.get(k) === next.get(k) ||
      /^\[package\](name|version|authors|description)$/.test(k)
    )
      continue;
    if (old.get(k) !== local.get(k)) throw Error("Cargo conflict " + k);
    const header = k.slice(0, k.indexOf("]") + 1);
    // Match a complete section line, never a mention inside a comment or value.
    const start = header ? lines.indexOf(header) + 1 : 0;
    if (header && !start) throw Error("Review new Cargo section");
    if (!old.has(k)) {
      lines.splice(start, 0, next.get(k));
      continue;
    }
    const index = lines.indexOf(old.get(k), start);
    if (index < 0) throw Error("Cargo conflict " + k);
    if (next.has(k)) lines[index] = next.get(k);
    else lines.splice(index, 1);
  }
  return lines.join("\n");
}
export function merge(file, base, local, next, review) {
  if (file.endsWith(".md")) return mergeIndex(file, base, local, next, review);
  if (file.endsWith(".toml")) return cargo(base, local, next);
  const data = combine(
    ...[base, local, next].map((v) => JSON.parse(v)),
    [],
    file,
    review,
  );
  if (file === "package.json") {
    const deps = data.dependencies ?? {};
    for (const group of [
      ["react", "react-dom"],
      ["@mantine/core", "@mantine/hooks", "@mantine/notifications"],
    ]) {
      const versions = group
        .map((name) => deps[name])
        .filter((v) => /^\d+\.\d+\.\d+$/.test(v));
      if (new Set(versions).size > 1)
        throw Error("Review related dependencies " + group.join(", "));
    }
    for (const name of Object.keys(deps))
      if (Object.hasOwn(data.devDependencies ?? {}, name))
        throw Error("Duplicate dependency " + name);
  }
  if (same(data, JSON.parse(next))) return next;
  if (same(data, JSON.parse(local))) return local;
  return JSON.stringify(data, null, 2) + "\n";
}
