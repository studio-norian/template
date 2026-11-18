import path from "node:path";

const inside = (parent, file) => {
  const relative = path.relative(parent, file);
  return (
    relative === "" ||
    (!relative.startsWith(`..${path.sep}`) &&
      relative !== ".." &&
      !path.isAbsolute(relative))
  );
};

// Resolve the project's relative imports and @/* alias without requiring files
// to exist, so the rule also works while a component is being scaffolded.
export function componentPrivacyRule(root) {
  return {
    meta: {
      type: "problem",
      schema: [],
      messages: {
        privateImport:
          "Private module belongs to {{owner}}. Consume its public index instead.",
      },
    },
    create(context) {
      const importer = context.filename;
      function check(node) {
        const specifier =
          node?.type === "TemplateLiteral" && node.expressions.length === 0
            ? node.quasis[0].value.cooked
            : node?.value;
        if (typeof specifier !== "string") return;
        const target = specifier.startsWith("@/")
          ? path.resolve(root, specifier.slice(2))
          : specifier.startsWith(".")
            ? path.resolve(path.dirname(importer), specifier)
            : undefined;
        if (!target || !inside(root, target)) return;
        const parts = path.relative(root, target).split(path.sep);
        for (let i = 0; i < parts.length; i++) {
          if (parts[i] !== "private") continue;
          const owner = path.resolve(root, ...parts.slice(0, i));
          if (!inside(owner, importer)) {
            context.report({
              node,
              messageId: "privateImport",
              data: { owner: path.relative(root, owner) },
            });
            return;
          }
        }
      }
      return {
        ImportDeclaration: (node) => check(node.source),
        ExportNamedDeclaration: (node) => check(node.source),
        ExportAllDeclaration: (node) => check(node.source),
        ImportExpression: (node) => check(node.source),
        TSImportType: (node) => check(node.source),
        TSExternalModuleReference: (node) => check(node.expression),
        CallExpression(node) {
          if (
            node.callee.type === "Identifier" &&
            node.callee.name === "require"
          )
            check(node.arguments[0]);
        },
      };
    },
  };
}
