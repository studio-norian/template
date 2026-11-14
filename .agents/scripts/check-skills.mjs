import path from "node:path";
import { check, files, read, exists, checkLinks, placeholder, prose } from "./check-utils.mjs";

check("Skills", (fail) => {
  const ids = new Set();
  const all = files(".agents/skills");
  for (const file of all.filter((file) => path.basename(file).toLowerCase() === "skill.md")) {
    if (path.basename(file) !== "SKILL.md") fail(file, "filename must be exactly SKILL.md");
    const id = path.basename(path.dirname(file));
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || id.length > 64) fail(file, "invalid skill ID");
    if (ids.has(id)) fail(file, `duplicate local ID: ${id}`);
    ids.add(id);
    const text = read(file);
    const front = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1];
    if (!front) { fail(file, "missing frontmatter"); continue; }
    // Deliberately validates the project's simple single-line metadata, not full YAML.
    for (const key of ["name", "description"]) {
      const matches = [...front.matchAll(new RegExp(`^${key}:\\s*(.*)$`, "gm"))];
      if (matches.length !== 1) { fail(file, `expected one ${key} field`); continue; }
      const value = matches[0][1].trim().replace(/^(['"])(.*)\1$/, "$2");
      if (!value || /^[>|]/.test(value)) fail(file, `${key} must be a nonempty single-line scalar`);
      if (key === "name" && value !== id) fail(file, "name must match directory ID");
    }
    let parent = path.dirname(path.dirname(file));
    while (parent.startsWith(".agents/skills")) {
      if (exists(path.join(parent, "SKILL.md"))) fail(file, "skill nested inside another skill");
      parent = path.dirname(parent);
    }
    if (placeholder.test(front) || placeholder.test(prose(text).replace(/`[^`]+`/g, ""))) fail(file, "unfinished placeholder in active definition");
    checkLinks(file, text, fail);
    for (const match of prose(text).matchAll(/`((?:references|scripts|templates)\/[^`]+)`/g)) {
      if (/[<>*]/.test(match[1])) continue; // Explicit generic authoring examples.
      if (!exists(path.join(path.dirname(file), match[1]))) fail(file, `missing resource: ${match[1]}`);
    }
  }
  for (const directory of new Set(all.filter((file) => file.split("/").length > 3).map((file) => file.split("/").slice(0, 3).join("/")))) {
    if (!all.some((file) => file.startsWith(`${directory}/`) && file.endsWith("/SKILL.md"))) {
      fail(directory, "skill directory has no SKILL.md definition");
    }
  }
});
