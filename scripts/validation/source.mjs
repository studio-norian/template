import ts from "typescript";
import path from "node:path";
import { exists, read } from "./common.mjs";

export { ts };
export const parse = (root, file) =>
  ts.createSourceFile(file, read(root, file), ts.ScriptTarget.Latest, true);
export function walk(node, visit) {
  visit(node);
  ts.forEachChild(node, (child) => walk(child, visit));
}
export function unwrap(node) {
  while (
    node &&
    (ts.isAsExpression(node) ||
      ts.isSatisfiesExpression(node) ||
      ts.isParenthesizedExpression(node))
  )
    node = node.expression;
  return node;
}
export function variables(source) {
  const result = new Map();
  for (const statement of source.statements) {
    if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (ts.isIdentifier(declaration.name))
          result.set(declaration.name.text, unwrap(declaration.initializer));
      }
    }
  }
  return result;
}
export function property(node, name) {
  return node && ts.isObjectLiteralExpression(node)
    ? unwrap(
        node.properties.find(
          (p) =>
            ts.isPropertyAssignment(p) &&
            p.name.getText().replace(/["']/g, "") === name,
        )?.initializer,
      )
    : undefined;
}
export function imports(source) {
  const result = [];
  walk(source, (node) => {
    if (ts.isImportDeclaration(node) && !node.importClause?.isTypeOnly) {
      const bindings = node.importClause?.namedBindings;
      if (
        !node.importClause?.name &&
        bindings &&
        ts.isNamedImports(bindings) &&
        bindings.elements.every((e) => e.isTypeOnly)
      )
        return;
      result.push(node.moduleSpecifier.text);
    } else if (
      ts.isExportDeclaration(node) &&
      !node.isTypeOnly &&
      node.moduleSpecifier
    ) {
      if (
        node.exportClause &&
        ts.isNamedExports(node.exportClause) &&
        node.exportClause.elements.every((e) => e.isTypeOnly)
      )
        return;
      result.push(node.moduleSpecifier.text);
    } else if (
      ts.isCallExpression(node) &&
      (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
        node.expression.getText(source) === "require") &&
      node.arguments[0] &&
      ts.isStringLiteral(node.arguments[0])
    ) {
      result.push(node.arguments[0].text);
    }
  });
  return result;
}
export function resolveLocal(root, from, specifier) {
  const stem = specifier.startsWith("@/")
    ? specifier.slice(2)
    : specifier.startsWith(".")
      ? path.posix.normalize(
          path.posix.join(path.posix.dirname(from), specifier),
        )
      : undefined;
  if (!stem) return undefined;
  return [
    stem,
    ...(/\.[cm]?jsx?$/.test(stem)
      ? [
          stem
            .replace(/\.js$/, ".ts")
            .replace(/\.jsx$/, ".tsx")
            .replace(/\.mjs$/, ".mts")
            .replace(/\.cjs$/, ".cts"),
        ]
      : []),
    ...[".ts", ".tsx", ".js", ".jsx", ".mjs", "/index.ts", "/index.tsx"].map(
      (ext) => stem + ext,
    ),
  ].find((file) => /\.[cm]?[jt]sx?$/.test(file) && exists(root, file));
}
