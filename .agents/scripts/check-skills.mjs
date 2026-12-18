import { parseMetadata } from "./skill-contract.mjs";
import path from "node:path";
import {
  check,
  files,
  read,
  exists,
  checkLinks,
  placeholder,
  prose,
} from "./check-utils.mjs";

check("Skills", (fail) => {
  const ids = new Set();
  const all = files(".agents/skills");
  for (const file of all.filter(
    (file) => path.basename(file).toLowerCase() === "skill.md",
  )) {
    if (path.basename(file) !== "SKILL.md")
      fail(file, "filename must be exactly SKILL.md");
    const id = path.basename(path.dirname(file));
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || id.length > 64)
      fail(file, "invalid skill ID");
    if (ids.has(id)) fail(file, `duplicate local ID: ${id}`);
    ids.add(id);
    const text = read(file);
    try {
      parseMetadata(text, id);
    } catch (error) {
      fail(file, error.message);
      continue;
    }
    let parent = path.dirname(path.dirname(file));
    while (parent.startsWith(".agents/skills")) {
      if (exists(path.join(parent, "SKILL.md")))
        fail(file, "skill nested inside another skill");
      parent = path.dirname(parent);
    }
    if (placeholder.test(prose(text).replace(/`[^`]+`/g, "")))
      fail(file, "unfinished placeholder in active definition");
    checkLinks(file, text, fail);
    for (const match of prose(text).matchAll(
      /`((?:references|scripts|templates)\/[^`]+)`/g,
    )) {
      if (/[<>*]/.test(match[1])) continue; // Explicit generic authoring examples.
      if (!exists(path.join(path.dirname(file), match[1])))
        fail(file, `missing resource: ${match[1]}`);
    }
  }
  for (const directory of new Set(
    all
      .filter((file) => file.split("/").length > 3)
      .map((file) => file.split("/").slice(0, 3).join("/")),
  )) {
    if (
      !all.some(
        (file) =>
          file.startsWith(`${directory}/`) && file.endsWith("/SKILL.md"),
      )
    ) {
      fail(directory, "skill directory has no SKILL.md definition");
    }
  }
});
