export const modules = {
  example: {
    paths: [
      "features/items",
      "app/(workspace)/items",
      "lib/query/keys.ts",
      "testing/e2e/items.spec.ts",
      "testing/example-audit.mjs",
      "lib/i18n/locales/en/items.json",
      "lib/i18n/locales/es/items.json",
    ],
    tests: ["testing/e2e/items.spec.ts"],
  },
  firebase: {
    paths: [
      "lib/firebase",
      "providers/firebase-provider.tsx",
      "providers/testing/firebase-provider.test.tsx",
      "firebase",
      "firebase.json",
    ],
    dependency: "firebase",
    tests: ["test:firebase:rules"],
    env: "NEXT_PUBLIC_FIREBASE_",
  },
  sqlite: {
    paths: [],
    dependency: "@tauri-apps/plugin-sql",
    native: true,
    permissions: ["sql:allow-load", "sql:allow-select", "sql:allow-execute"],
    tests: ["check:tauri-config"],
  },
  native: {
    paths: [],
    dependency: "@tauri-apps/cli",
    tests: ["lint:rust", "format:rust:check"],
  },
};
export function included(file, key) {
  return modules[key].paths.some((p) => p === file || file.startsWith(p + "/"));
}
export function selectFiles(list, app) {
  return list.filter(
    (f) =>
      (app.mode === "example" || !included(f, "example")) &&
      (app.firebase || !included(f, "firebase")),
  );
}
export function sqlitePlan(read) {
  const cargo = "src-tauri/Cargo.toml",
    cap = "src-tauri/capabilities/default.json";
  const data = JSON.parse(read(cap)),
    before = read(cargo);
  const after = before.replace(/^(default\s*=\s*)\[\s*\]/m, '$1["sqlite"]');
  if (
    before === after ||
    data.permissions.some((p) => String(p.identifier ?? p).startsWith("sql:"))
  )
    throw Error("Review existing Cargo features or SQL grants first");
  data.permissions.push(...modules.sqlite.permissions);
  return [
    [cargo, after],
    [cap, JSON.stringify(data, null, 2) + "\n"],
  ];
}
