import ts from "typescript";

// Only rewrite release files. Product worktrees are merged separately by the planner.
export const workspaceEntries = new Map([
  ["app/(workspace)/page.tsx", "@/features/home/public"],
  ["app/(workspace)/layout.tsx", "@/components/layout/workspace-shell"],
]);

export function productEntry(file, source, requireTour = false) {
  const target = workspaceEntries.get(file);
  if (!target) throw Error("Unknown workspace entry " + file);
  const result = source.replace(
    /(\bfrom\s+)(["'])@\/starter\/tour\2/,
    (_, prefix, quote) => prefix + quote + target + quote,
  );
  if ((requireTour && result === source) || result.includes("@/starter/tour"))
    throw Error("Unexpected starter entry in " + file);
  return result;
}

// Remove only the optional wrapper. Preserve its descendants, expressions and other providers.
export function withoutFirebase(text) {
  const source = ts.createSourceFile(
    "app-providers.tsx",
    text,
    ts.ScriptTarget.Latest,
    true,
  );
  const edits = [];
  function remove(node) {
    edits.push([node.getStart(source), node.end]);
  }
  function visit(node) {
    if (
      ts.isImportDeclaration(node) &&
      node.moduleSpecifier.text === "./firebase-provider"
    )
      remove(node);
    if (
      ts.isJsxElement(node) &&
      node.openingElement.tagName.getText(source) === "FirebaseProvider"
    ) {
      remove(node.openingElement);
      remove(node.closingElement);
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  if (edits.length !== 3)
    throw Error("Expected one Firebase import and one provider wrapper");
  for (const [start, end] of edits.sort((a, b) => b[0] - a[0]))
    text = text.slice(0, start) + text.slice(end);
  return text;
}

export function withoutFirebaseEnv(workflow) {
  const lines = workflow.split(/\r?\n/);
  const start = lines.indexOf("env:");
  if (start < 0) throw Error("Missing build environment");
  let end = start + 1;
  while (end < lines.length && /^\s+/.test(lines[end])) end++;
  const rest = lines
    .slice(start + 1, end)
    .filter((line) => !line.trimStart().startsWith("NEXT_PUBLIC_FIREBASE_"));
  if (end === start + 1 + rest.length)
    throw Error("Missing Firebase variables");
  lines.splice(start, end - start, ...(rest.length ? ["env:", ...rest] : []));
  return lines.join("\n");
}
