import { files, json } from "./common.mjs";
import { parse, variables, ts } from "./source.mjs";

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
export function validate(root) {
  const errors = [];
  const declarations = variables(parse(root, "lib/i18n/index.ts"));
  const supported = declarations.get("supportedLanguages");
  const fallback = declarations.get("defaultLanguage");
  if (
    !supported ||
    !ts.isArrayLiteralExpression(supported) ||
    !supported.elements.every(ts.isStringLiteral) ||
    !fallback ||
    !ts.isStringLiteral(fallback)
  ) {
    return [
      "lib/i18n/index.ts: declare supportedLanguages as a literal array and defaultLanguage as a literal string so resources can be validated",
    ];
  }
  const languages = supported.elements.map((e) => e.text);
  if (
    !languages.includes(fallback.text) ||
    new Set(languages).size !== languages.length
  )
    errors.push(
      "lib/i18n/index.ts: defaultLanguage must be supported and language codes must be unique",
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
    const reference = resources.get(`${fallback.text}/${namespace}`);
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
            `${file}: ${key} differs from ${fallback.text}; align message keys`,
          );
        else if (tokens(reference.get(key)) !== tokens(messages.get(key)))
          errors.push(
            `${file}: ${key} has incompatible interpolation variables; match ${fallback.text}`,
          );
      }
    }
  }
  return errors;
}
