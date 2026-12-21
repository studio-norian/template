import { checkRegistry } from "../project/registry.mjs";
import { exists, files, json } from "./common.mjs";
import { parse, variables, ts, walk } from "./source.mjs";

function flatten(value, prefix, output, errors, file) {
  if (typeof value === "string") {
    if (!value.trim())
      errors.push(`${file}: ${prefix} is empty; provide a translation`);
    output.set(prefix, value);
  } else if (value && typeof value === "object" && !Array.isArray(value)) {
    if (!Object.keys(value).length)
      errors.push(`${file}: ${prefix || "root"} is empty; add message keys`);
    for (const [key, child] of Object.entries(value))
      flatten(child, prefix ? `${prefix}.${key}` : key, output, errors, file);
  } else errors.push(`${file}: ${prefix} must be a string or message object`);
}
function tokens(value) {
  // Compare variable identity and escaping; formatting options may vary by locale.
  return [
    ...new Set(
      [...value.matchAll(/{{\s*(-?\s*[^{} ,]+)(?:,[^{}]*)?\s*}}/g)].map((m) =>
        m[1].replace(/\s/g, ""),
      ),
    ),
  ]
    .sort()
    .join("|");
}
// A bare key is valid for a cardinal plural only when the call passes
// count and the catalog contains the supported one/other pair.
function pluralCall(node, key, keys) {
  const options = ts.isCallExpression(node) && node.arguments[1];
  return (
    options &&
    ts.isObjectLiteralExpression(options) &&
    options.properties.some(
      (option) =>
        (ts.isPropertyAssignment(option) ||
          ts.isShorthandPropertyAssignment(option)) &&
        option.name.text === "count",
    ) &&
    keys.has(key + "_one") &&
    keys.has(key + "_other")
  );
}
function languageList(node) {
  return node &&
    ts.isArrayLiteralExpression(node) &&
    node.elements.every(ts.isStringLiteral)
    ? node.elements.map((e) => e.text)
    : null;
}
export function configuredLanguages(text) {
  const ast = ts.createSourceFile(
    "languages.ts",
    text,
    ts.ScriptTarget.Latest,
    true,
  );
  const list = languageList(variables(ast).get("supportedLanguages"));
  if (!list?.length)
    throw Error("Declare supportedLanguages as a nonempty literal array");
  return list;
}
export function validate(root) {
  const errors = [];
  const configured = exists(root, "config/languages.ts");
  const declarations = variables(
    parse(root, configured ? "config/languages.ts" : "lib/i18n/index.ts"),
  );
  const languages = languageList(declarations.get("supportedLanguages"));
  const declared = declarations.get("defaultLanguage");
  const fallback = configured
    ? json(root, "config/app.json").defaultLanguage
    : declared && ts.isStringLiteral(declared)
      ? declared.text
      : undefined;
  if (!languages || typeof fallback !== "string") {
    return [
      "Declare supportedLanguages as a literal array and defaultLanguage as a string in the language configuration",
    ];
  }
  if (
    !languages.includes(fallback) ||
    new Set(languages).size !== languages.length
  )
    errors.push(
      "Language configuration: defaultLanguage must be supported and language codes must be unique",
    );
  const resources = new Map();
  for (const file of files(root, "lib/i18n/locales").filter((f) =>
    f.endsWith(".json"),
  )) {
    const [, language, namespace] =
      file.match(/^lib\/i18n\/locales\/([^/]+)\/(.+)\.json$/) ?? [];
    if (!language || !languages.includes(language)) {
      errors.push(`${file}: locale is not registered in supportedLanguages`);
      continue;
    }
    const messages = new Map();
    flatten(json(root, file), "", messages, errors, file);
    resources.set(`${language}/${namespace}`, messages);
  }
  const namespaces = [
    ...new Set(
      [...resources.keys()].map((key) => key.slice(key.indexOf("/") + 1)),
    ),
  ];
  if (!namespaces.length)
    errors.push("lib/i18n/locales: add at least one translation namespace");
  for (const namespace of namespaces) {
    const reference = resources.get(`${fallback}/${namespace}`);
    for (const language of languages) {
      const file = `lib/i18n/locales/${language}/${namespace}.json`;
      const messages = resources.get(`${language}/${namespace}`);
      if (!messages) {
        errors.push(`${file}: missing namespace; add the locale resource`);
        continue;
      }
      if (!reference) continue;
      for (const key of new Set([...reference.keys(), ...messages.keys()])) {
        if (!messages.has(key) || !reference.has(key))
          errors.push(
            `${file}: ${key} differs from ${fallback}; align message keys`,
          );
        else if (tokens(reference.get(key)) !== tokens(messages.get(key)))
          errors.push(
            `${file}: ${key} has incompatible interpolation variables; match ${fallback}`,
          );
      }
    }
  }
  const keys = new Set();
  for (const namespace of namespaces) {
    for (const key of resources.get(fallback + "/" + namespace)?.keys() ?? []) {
      if (keys.has(key))
        errors.push(namespace + ": duplicate translation " + key);
      keys.add(key);
    }
  }
  for (const dir of [
    "app",
    "components",
    "features",
    "config",
    "lib",
    "providers",
    "stores",
  ]) {
    for (const file of files(root, dir)) {
      if (!/\.tsx?$/.test(file) || file.includes("/testing/")) continue;
      walk(parse(root, file), (node) => {
        const arg =
          ts.isCallExpression(node) &&
          (ts.isIdentifier(node.expression) ||
            ts.isPropertyAccessExpression(node.expression)) &&
          (node.expression.name ?? node.expression).text === "t"
            ? node.arguments[0]
            : ts.isPropertyAssignment(node) &&
                ["labelKey", "messageKey", "titleKey"].includes(node.name.text)
              ? node.initializer
              : undefined;
        if (
          arg &&
          ts.isStringLiteralLike(arg) &&
          !keys.has(arg.text) &&
          !pluralCall(node, arg.text, keys)
        )
          errors.push(file + ": missing translation " + arg.text);
      });
    }
  }
  if (configured) errors.push(...checkRegistry(root, keys));
  return errors;
}
