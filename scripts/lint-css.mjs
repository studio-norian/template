import stylelint from "stylelint";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
const name = "norian/tokens";
const brandFile = "styles/brand.css";
function declaredTokens(file) {
  const css = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  return Array.from(css.matchAll(/(--[\w-]+)\s*:/g), (match) => match[1]);
}
const paletteFile = "styles/palettes.css";
const sharedTokens = new Set([
  ...declaredTokens("styles/tokens.css"),
  ...(existsSync(paletteFile) ? declaredTokens(paletteFile) : []),
]);
const tokens = new Set([
  ...sharedTokens,
  ...(existsSync(brandFile) ? declaredTokens(brandFile) : []),
]);
const plugin = stylelint.createPlugin(name, () => (root, result) => {
  const file = path
    .relative(process.cwd(), root.source.input.file)
    .replaceAll("\\", "/");
  const palette = file === paletteFile;
  const foundation = file === "styles/tokens.css" || palette;
  const brand = file === brandFile;
  const global = foundation || brand || file === "app/globals.css";
  const fail = (node, message) =>
    stylelint.utils.report({ node, result, ruleName: name, message });
  if (!global && !file.endsWith(".module.css")) fail(root, "Use a CSS Module");
  root.walkRules((rule) => {
    if (
      !global &&
      (!rule.selector.includes(".") ||
        /:global(?!\(\[data-mantine-color-scheme=)/.test(rule.selector))
    )
      fail(rule, "Scope styles locally");
  });
  root.walkAtRules("media", (node) => {
    for (const [value] of node.params.matchAll(/[\d.]+(?:px|rem|em)/g))
      if (!["36em", "48em", "62em", "75em", "88em"].includes(value))
        fail(node, "Unknown breakpoint " + value);
  });
  root.walkDecls((node) => {
    const { prop, value } = node;
    if (
      palette &&
      (!prop.startsWith("--palette-") || !/^#[0-9a-f]{6}$/i.test(value))
    )
      fail(node, "Palette files accept hex color tokens only");
    if (brand && !prop.startsWith("--"))
      fail(node, "Brand CSS accepts only custom properties");
    const available = foundation ? sharedTokens : tokens;
    for (const [, token] of value.matchAll(/var\(\s*(--[\w-]+)/g))
      if (!available.has(token) && !token.startsWith("--mantine-"))
        fail(node, "Unknown token " + token);
    if (foundation || brand) return;
    if (prop.startsWith("--") && !global)
      fail(node, "Declare tokens in foundations");
    // Strip token names before looking for units. Reduce nested references
    // inside out so literal fallback values remain visible to both checks.
    const unnamed = value.replace(/var\(\s*--[\w-]+/g, "var(");
    let raw = unnamed.trim();
    let previous;
    do {
      previous = raw;
      raw = raw
        .replace(
          /var\(\s*(?:,\s*(?:0|none|inherit|normal|transparent|currentColor)?\s*)?\)/gi,
          "",
        )
        .trim();
    } while (raw !== previous);
    if (
      /#(?:[a-f\d]{3,8})\b|(?:rgba?|hsla?|oklch|hwb|color)\(|[\d.]+(?:px|rem|em|ms|s|pt|vh|vw|ch)\b/i.test(
        unnamed,
      )
    )
      fail(node, "Use a registered role for " + prop);
    if (
      /^(?:(?:background-)?color|background|(?:border|outline)-color|box-shadow|text-shadow|font(?:-size|-family|-weight)?|z-index|line-height|border-radius|transition-duration|animation-duration)$/.test(
        prop,
      ) &&
      raw &&
      !/^(?:0|none|inherit|normal|transparent|currentColor)$/i.test(raw)
    )
      fail(node, "Use a semantic token for " + prop);
  });
});
const result = await stylelint.lint({
  files: [
    "{app,styles,components,features,providers,lib,stores,starter/tour}/**/*.css",
  ],
  config: {
    plugins: [plugin],
    rules: {
      [name]: true,
      "declaration-no-important": true,
      "declaration-block-no-duplicate-properties": true,
      "declaration-block-no-duplicate-custom-properties": true,
      "selector-max-id": 0,
      "selector-max-specificity": "0,4,2",
      "property-no-unknown": true,
      "block-no-empty": true,
      "color-no-invalid-hex": true,
      "no-duplicate-selectors": true,
    },
  },
  formatter: "string",
});
if (result.report) console.error(result.report);
if (result.errored || result.results.some((r) => r.warnings.length))
  process.exitCode = 1;
