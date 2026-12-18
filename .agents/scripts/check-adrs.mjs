import path from "node:path";
import { check, files, read, checkLinks, checkIndexed, placeholder } from "./check-utils.mjs";

check("ADRs", (fail) => {
  const records = new Map();
  for (const file of files(".agents/adr").filter((file) => file.endsWith(".md"))) {
    if (["README.md", "AGENTS.md"].includes(path.basename(file))) continue;
    const number = path.basename(file).match(/^((?:app-)?\d{4})-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/)?.[1];
    if (!number || number.endsWith("0000")) { fail(file, "expected NNNN-kebab-case-title.md or app-NNNN-kebab-case-title.md (starting at 0001)"); continue; }
    const id = `ADR-${number.toUpperCase()}`;
    const text = read(file);
    if (!new RegExp(`^# ${id}: .+`, "m").test(text)) fail(file, "title ID must match filename");
    if (records.has(id)) fail(file, `duplicate ID: ${id}`);
    const fields = {};
    for (const field of ["Status", "Date", "Scope", "Authority", "Supersedes", "Superseded by"]) {
      const matches = [...text.matchAll(new RegExp(`^- ${field}: (.*)$`, "gm"))];
      fields[field] = matches[0]?.[1].trim() ?? "";
      if (matches.length !== 1 || !fields[field]) fail(file, `expected one nonempty ${field} field`);
    }
    if (!["proposed", "accepted", "rejected", "superseded"].includes(fields.Status)) fail(file, "invalid status");
    const date = new Date(fields.Date);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fields.Date) || Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== fields.Date) fail(file, "invalid ISO date");
    for (const heading of ["Decision", "Context", "Rationale", "Consequences", "Revisit When"]) {
      const body = text.split(new RegExp(`^## ${heading}\\s*$`, "m"))[1]?.split(/^## /m)[0].trim();
      if (!body) fail(file, `missing or empty ${heading} section`);
    }
    if (placeholder.test(text) || /<[^>]+>/.test(text)) fail(file, "unfinished placeholder in ADR");
    checkLinks(file, text, fail);
    checkIndexed(file, "Decisions Index", fail, [id, fields.Status]);
    records.set(id, { file, fields });
  }
  for (const [id, { file, fields }] of records) {
    for (const [field, reciprocal] of [["Supersedes", "Superseded by"], ["Superseded by", "Supersedes"]]) {
      const value = fields[field];
      if (value === "none") continue;
      const target = value.match(/^\[(ADR-(?:APP-)?\d{4})\]\(([^)]+)\)$/);
      const other = target && records.get(target[1]);
      if (!other || target[1] === id) { fail(file, `${field} must link to another existing ADR or be none`); continue; }
      if (path.normalize(path.join(path.dirname(file), target[2])) !== other.file) fail(file, `${field} link and ID disagree`);
      if (!other.fields[reciprocal].startsWith(`[${id}](`)) fail(file, `missing reciprocal ${reciprocal} link in ${other.file}`);
      if (field === "Superseded by" && fields.Status !== "superseded") fail(file, "replaced record must be superseded");
    }
    if (fields.Status === "superseded" && fields["Superseded by"] === "none") fail(file, "superseded record needs its replacement");
  }
  console.log(`ADRs inspected: ${records.size}`);
});
