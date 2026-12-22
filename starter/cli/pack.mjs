import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
const out = path.resolve(".ui-audit/cli");
fs.mkdirSync(out, { recursive: true });
const temp = fs.mkdtempSync(path.join(out, "pack-"));
const pkg = JSON.parse(fs.readFileSync("package.json"));
const deps = {};
const files = new Set([
  "starter/cli/bin.mjs",
  "scripts/project/profile-tree.mjs",
]);
try {
  for (const file of files) {
    if (
      !/^(scripts|starter\/cli|\.agents\/scripts)\/[\w./-]+\.mjs$/.test(file) ||
      !fs.lstatSync(file).isFile()
    )
      throw Error("Unexpected dependency " + file);
    const dest = path.join(temp, file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(file, dest);
    const source = ts.createSourceFile(
      file,
      fs.readFileSync(file, "utf8"),
      ts.ScriptTarget.Latest,
    );
    for (const node of source.statements) {
      if (!ts.isImportDeclaration(node) && !ts.isExportDeclaration(node))
        continue;
      const name = node.moduleSpecifier?.text;
      if (!name || name.startsWith("node:")) continue;
      if (name.startsWith("."))
        files.add(path.posix.join(path.posix.dirname(file), name));
      else {
        deps[name] = pkg.dependencies[name] ?? pkg.devDependencies[name];
        if (!deps[name]) throw Error("Missing version " + name);
      }
    }
  }
  fs.chmodSync(path.join(temp, "starter/cli/bin.mjs"), 0o755);
  fs.writeFileSync(
    path.join(temp, "package.json"),
    JSON.stringify(
      {
        name: "@studio-norian/template-cli",
        version: pkg.version,
        private: true,
        type: "module",
        engines: pkg.engines,
        bin: { "norian-template": "starter/cli/bin.mjs" },
        files: [...files],
        dependencies: deps,
      },
      null,
      2,
    ),
  );
  execFileSync(
    process.execPath,
    [
      process.env.npm_execpath,
      "pack",
      "--ignore-scripts",
      "--pack-destination",
      out,
    ],
    { cwd: temp, stdio: "inherit" },
  );
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
