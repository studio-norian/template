import ts from "typescript";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { safe, matches } from "./ownership.mjs";
import { workspace } from "./transaction.mjs";
import { readJSON } from "./state.mjs";
function parse(file, text) {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  if (source.parseDiagnostics.length) throw Error("Invalid syntax in " + file);
  return source;
}
export function rewrite(file, text, lookup) {
  const source = parse(file, text);
  const edits = [];
  for (const node of source.statements) {
    if (
      !ts.isImportDeclaration(node) ||
      node.attributes ||
      node.importClause?.name
    )
      continue;
    const bindings = node.importClause?.namedBindings;
    if (!bindings || !ts.isNamedImports(bindings) || !bindings.elements.length)
      continue;
    const spec = node.moduleSpecifier;
    const match = /^@\/features\/([\w-]+)\/([\w-]+(?:\/[\w-]+)*)$/.exec(
      spec.text,
    );
    if (
      !match ||
      match[2] === "public" ||
      file.startsWith("features/" + match[1] + "/")
    )
      continue;
    const target = "features/" + match[1] + "/public";
    const api = lookup(target + ".ts");
    if (!api) continue;
    const names = new Set();
    for (const exp of parse(target + ".ts", api).statements) {
      if (
        !ts.isExportDeclaration(exp) ||
        exp.isTypeOnly ||
        exp.moduleSpecifier?.text !== "./" + match[2] ||
        !exp.exportClause ||
        !ts.isNamedExports(exp.exportClause)
      )
        continue;
      for (const e of exp.exportClause.elements)
        if (!e.propertyName && !e.isTypeOnly) names.add(e.name.text);
    }
    if (
      bindings.elements.every((e) => names.has((e.propertyName ?? e.name).text))
    )
      edits.push([spec.getStart(source) + 1, spec.end - 1, "@/" + target]);
  }
  for (const [start, end, value] of edits.reverse())
    text = text.slice(0, start) + value + text.slice(end);
  return text;
}
export function migrate(args) {
  const { values } = parseArgs({
    args,
    options: { file: { type: "string" }, write: { type: "boolean" } },
  });
  const file = values.file;
  if (!safe(file) || !/^((app|features|components)\/).+\.tsx?$/.test(file))
    throw Error("Specify --file PATH to a product TS or TSX file");
  const root = fs.realpathSync(".");
  const tx = workspace(root);
  const dir = tx.pending() && tx.owned() ? tx.sandbox : root;
  const policy = readJSON(root, "template-sync.json", {});
  const local = readJSON(root, ".template/overrides.json", {});
  if (
    !matches(policy.local, file) ||
    [policy.sync, policy.regenerate, local.protect, local.manual].some((list) =>
      matches(list, file),
    )
  )
    throw Error("Protected or unmanaged file");
  const read = (f) => {
    const p = path.join(dir, f);
    if (!fs.existsSync(p)) return;
    if (fs.realpathSync(p) !== p || !fs.lstatSync(p).isFile())
      throw Error("Unsafe path");
    return fs.readFileSync(p, "utf8");
  };
  const input = read(file);
  if (input === undefined) throw Error("Missing file");
  const output = rewrite(file, input, read);
  if (values.write && output !== input) {
    if (dir === root)
      throw Error("Writing requires a pending owned update candidate");
    const temp = fs.mkdtempSync(
      path.join(path.dirname(path.join(dir, file)), ".migration-"),
    );
    try {
      fs.writeFileSync(path.join(temp, "result"), output);
      if (read(file) !== input) throw Error("Concurrent edit");
      fs.renameSync(path.join(temp, "result"), path.join(dir, file));
    } finally {
      fs.rmSync(temp, { recursive: true, force: true });
    }
  }
  console.log(
    JSON.stringify(
      {
        file,
        changed: input !== output,
        written: Boolean(values.write && input !== output),
        preview: values.write ? undefined : output,
      },
      null,
      2,
    ),
  );
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  migrate(process.argv.slice(2));
