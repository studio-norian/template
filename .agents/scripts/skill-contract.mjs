import { load, JSON_SCHEMA } from "js-yaml";
import path from "node:path";
import { placeholder, prose } from "./check-utils.mjs";

export function parseMetadata(text, id) {
  const header = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1];
  if (!header) throw Error("missing frontmatter");
  const data = load(header, { schema: JSON_SCHEMA });
  if (data?.name !== id) throw Error("name must match directory ID");
  if (
    typeof data.description !== "string" ||
    !data.description.trim() ||
    placeholder.test(header)
  )
    throw Error("provide a concrete description and remove placeholders");
  const meta = data.metadata;
  if (
    meta !== undefined &&
    (!meta || typeof meta !== "object" || Array.isArray(meta))
  )
    throw Error("metadata must be a mapping");
  const flags = [
    meta?.["opencode/autoinvoke"],
    data["disable-model-invocation"],
  ].filter((v) => v !== undefined);
  if (flags.length > 1 || flags.some((v) => typeof v !== "boolean"))
    throw Error("use one boolean invocation flag");
  return data;
}

export function coverage(text) {
  const sections = prose(text)
    .split(/^## /m)
    .slice(1)
    .map((s) => s.trim());
  const missing = [];
  for (const name of [
    "Responsibility",
    "Purpose and Scope",
    "Inputs and Prerequisites",
    "Reference Routing",
    "Workflow",
    "Expected Output",
    "Example",
  ]) {
    if (!sections.some((s) => s.startsWith(name) && s.includes("\n")))
      missing.push(name);
  }
  if (!sections.some((s) => s.split("\n")[0].includes("Recovery")))
    missing.push("Recovery");
  if (!/^\*\*Acceptance\.\*\* \S/m.test(prose(text)))
    missing.push("Acceptance");
  return missing;
}

// Follow paths within one skill only. Cross-skill links are checked by check:agent-resources.
export function unreachable(resources) {
  const visited = new Set(["SKILL.md"]);
  for (const file of visited) {
    for (const [, target] of (resources.get(file) ?? "").matchAll(
      /(?:\]\(|`)([.\w\/-]+\.md)(?=[#)`])/g,
    )) {
      const relative = path.posix.join(path.posix.dirname(file), target);
      if (resources.has(relative)) visited.add(relative);
    }
  }
  return [...resources.keys()].filter((f) => !visited.has(f));
}

export function consistency(text, pkg) {
  const errors = [];
  for (const [, cmd] of text.matchAll(/\bnpm run ([\w:-]+)/g))
    if (!Object.hasOwn(pkg.scripts, cmd)) errors.push("unknown command " + cmd);
  const body = prose(text).replace(/\s+/g, " ");
  if (
    pkg.scripts["test:unit"] &&
    /(?:no |does not have a |has no )(?:JavaScript |frontend |JS )?test runner (?:is )?configured(?! by this skill)/i.test(
      body,
    )
  )
    errors.push("outdated test runner guidance");
  if (/desktop:build` for release/.test(body))
    errors.push("release requires --release");
  if (/app\.spec\.ts` contains exactly four/.test(body))
    errors.push("discover journeys from active specs");
  return errors;
}

export function capabilities(app, pkg, exists, read) {
  const errors = [];
  const match = (label, enabled, parts) => {
    if (!parts.every((value) => Boolean(value) === enabled))
      errors.push(label + " differs from config/capabilities.json");
  };
  match("Firebase", app.firebase, [
    app.notifications && !app.firebase ? false : pkg.dependencies.firebase,
    pkg.scripts["test:firebase:rules"],
    exists("lib/firebase"),
    exists("providers/firebase-provider.tsx"),
  ]);
  if (read) {
    const cargo = read("src-tauri/Cargo.toml");
    const permissions = JSON.parse(
      read("src-tauri/capabilities/default.json"),
    ).permissions;
    const defaults = cargo.match(/^default\s*=\s*\[([^\]]*)\]/m)?.[1] ?? "";
    if (app.notifications !== undefined)
      match("Notifications", app.notifications, [
        defaults.includes('"notifications"'),
        permissions.includes("notifications:allow-notify"),
        Boolean(app.notifications && pkg.dependencies.firebase),
        exists("lib/push/firebase.ts") &&
          !read("lib/push/firebase.ts").includes("// Push adapter disabled"),
      ]);
    match("SQLite", app.sqlite, [
      defaults.includes('"sqlite"'),
      permissions.some((p) => String(p.identifier ?? p).startsWith("sql:")),
    ]);
    if (app.sqlite && !pkg.dependencies["@tauri-apps/plugin-sql"])
      errors.push("SQLite requires JS plugin");
  }
  match("Starter", exists("starter/project-init.mjs"), [
    pkg.scripts["project:init"],
    pkg.scripts["project:inventory"],
    pkg.scripts["test:starter"],
  ]);
  return errors;
}
