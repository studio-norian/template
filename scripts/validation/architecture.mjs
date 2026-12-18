import { builtinModules } from "node:module";
import { exists, files } from "./common.mjs";
import {
  imports,
  parse,
  property,
  resolveLocal,
  ts,
  unwrap,
  variables,
  walk,
} from "./source.mjs";

export function validate(root) {
  const errors = [];
  const config = parse(root, "next.config.ts");
  const declarations = variables(config);
  let value = unwrap(config.statements.find(ts.isExportAssignment)?.expression);
  if (value && ts.isIdentifier(value)) value = declarations.get(value.text);
  if (property(value, "output")?.text !== "export")
    errors.push('next.config.ts: keep a statically readable output: "export"');
  if (
    property(property(value, "images"), "unoptimized")?.kind !==
    ts.SyntaxKind.TrueKeyword
  )
    errors.push(
      "next.config.ts: images.unoptimized must be true for this static starter",
    );
  for (const name of ["proxy", "middleware"])
    for (const prefix of ["", "src/"])
      for (const ext of ["ts", "js"]) {
        if (exists(root, `${prefix}${name}.${ext}`))
          errors.push(
            `${prefix}${name}.${ext}: request middleware requires a server; use static routing/client behavior`,
          );
      }
  const sources = new Map();
  const clients = [];
  for (const file of [
    "app",
    "components",
    "config",
    "features",
    "lib",
    "providers",
    "stores",
    "styles",
  ]
    .flatMap((dir) => files(root, dir))
    .filter((f) => /\.[cm]?[jt]sx?$/.test(f) && !f.endsWith(".d.ts"))) {
    const source = parse(root, file);
    sources.set(file, source);
    if (
      source.statements.some(
        (n) =>
          ts.isExpressionStatement(n) &&
          ts.isStringLiteral(n.expression) &&
          n.expression.text === "use client",
      )
    )
      clients.push(file);
    walk(source, (node) => {
      if (
        ts.isExpressionStatement(node) &&
        ts.isStringLiteral(node.expression) &&
        node.expression.text === "use server"
      )
        errors.push(
          `${file}: Server Actions are incompatible with static export`,
        );
    });
    for (const specifier of imports(source)) {
      if (["next/headers", "next/cache"].includes(specifier))
        errors.push(
          `${file}: ${specifier} requires server behavior; use a client/static equivalent`,
        );
      if (
        specifier.startsWith("@tauri-apps/") &&
        !file.startsWith("lib/platform/")
      )
        errors.push(
          `${file}: import ${specifier} through a lib/platform adapter with explicit browser behavior`,
        );
    }
    if (/\/route\.[jt]s$/.test(file)) {
      if (variables(source).get("dynamic")?.text !== "force-static")
        errors.push(
          `${file}: static GET handlers must explicitly export dynamic = "force-static"`,
        );
      for (const statement of source.statements) {
        if (
          !statement.modifiers?.some(
            (m) => m.kind === ts.SyntaxKind.ExportKeyword,
          )
        )
          continue;
        const names = ts.isFunctionDeclaration(statement)
          ? [statement.name?.text]
          : ts.isVariableStatement(statement)
            ? statement.declarationList.declarations.map((d) =>
                d.name.getText(),
              )
            : [];
        if (
          names.some((name) =>
            ["POST", "PUT", "DELETE", "PATCH", "HEAD", "OPTIONS"].includes(
              name,
            ),
          )
        )
          errors.push(`${file}: only static GET handlers are supported`);
      }
    }
  }
  const builtins = new Set(
    builtinModules.map((name) => name.replace(/^node:/, "")),
  );
  const visited = new Set();
  while (clients.length) {
    const file = clients.pop();
    if (visited.has(file)) continue;
    visited.add(file);
    const source = sources.get(file) ?? parse(root, file);
    for (const specifier of imports(source)) {
      if (
        specifier.startsWith("node:") ||
        builtins.has(specifier) ||
        specifier === "server-only"
      )
        errors.push(
          `${file}: ${specifier} is reachable from a client component; move it out of the client dependency graph`,
        );
      const local = resolveLocal(root, file, specifier);
      if (local) clients.push(local);
    }
  }
  boundaries(root, sources, errors);
  return errors;
}

function boundaries(root, sources, errors) {
  const graph = new Map();
  const domain = (f) => /^features\/([^/]+)\//.exec(f)?.[1];
  for (const [file, source] of sources) {
    const from = domain(file);
    const edges = new Set();
    graph.set(file, edges);
    const runtime = new Set(imports(source));
    const refs = new Set(runtime);
    walk(source, (n) => {
      if (
        (ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) &&
        n.moduleSpecifier
      )
        refs.add(n.moduleSpecifier.text);
      if (ts.isImportTypeNode(n) && ts.isLiteralTypeNode(n.argument))
        refs.add(n.argument.literal.text);
    });
    for (const ref of refs) {
      const target = resolveLocal(root, file, ref);
      if (!target) continue;
      const to = domain(target);
      if (to && from !== to) {
        if (/^(components|lib|config|stores|styles)\//.test(file))
          errors.push(file + ": shared infrastructure cannot depend on " + to);
        else if (!/^features\/[^/]+\/public(?:-types)?\.tsx?$/.test(target))
          errors.push(
            file + ": import features/" + to + "/public instead of " + target,
          );
      }
      if (runtime.has(ref)) edges.add(target);
    }
  }
  const done = new Set(),
    stack = new Set();
  function visit(file) {
    if (stack.has(file)) {
      errors.push(
        "Dependency cycle: " +
          [
            ...Array.from(stack).slice(Array.from(stack).indexOf(file)),
            file,
          ].join(" -> "),
      );
      return;
    }
    if (done.has(file)) return;
    stack.add(file);
    for (const next of graph.get(file) ?? []) visit(next);
    stack.delete(file);
    done.add(file);
  }
  for (const file of graph.keys()) visit(file);
}
