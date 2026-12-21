const patterns = {
  agents: /^(AGENTS\.md|\.agents\/)/,
  ci: /^\.github\//,
  quality: /^(\.githooks|eslint|\.prettier|scripts\/validation)/,
  testing: /^(testing\/|playwright|vitest|scripts\/tests)/,
  firebase: /firebase/i,
  sqlite: /sqlite/i,
  native: /^(src-tauri\/|lib\/platform)/,
  design: /^(styles\/|config\/design|docs\/(design|ui-|content|norian))/,
  i18n: /i18n|language-sync/,
  tooling: /^(scripts\/|template-sync\.json|\.template\/)/,
  core: /.*/,
};
export const groups = Object.keys(patterns);
export const groupFor = (file) => {
  if (file.startsWith("lib/push/")) return "core";
  if (file === "scripts/project/push-firebase.ts.txt") return "tooling";
  return groups.find((g) => patterns[g].test(file));
};
export function select(options, disabled = []) {
  const parse = (s) => (s ? s.split(",") : []);
  if (disabled.includes("native")) disabled = [...disabled, "sqlite"];
  const omit = new Set([...parse(options.exclude), ...disabled]);
  const selected = new Set(
    options.only ? parse(options.only) : groups.filter((g) => !omit.has(g)),
  );
  for (const g of [...omit, ...selected])
    if (!groups.includes(g)) throw Error("Unknown group " + g);
  const requireGroup = (g) => {
    if (omit.has(g)) throw Error("Excluded required group " + g);
    selected.add(g);
  };
  for (const g of selected) {
    if (["agents", "quality", "testing", "ci"].includes(g))
      requireGroup("tooling");
    if (g === "tooling") requireGroup("quality");
    if (g === "sqlite") requireGroup("native");
    if (g === "native" && !disabled.includes("sqlite")) requireGroup("sqlite");
    requireGroup(g);
  }
  if (!selected.size) throw Error("Empty selection");
  return [...selected];
}
