import { detailed } from "../../.agents/scripts/references.mjs";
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
    shared: [
      "features/home/components/home-view.tsx",
      "lib/i18n/locales/en/navigation.json",
      "lib/i18n/locales/es/navigation.json",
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
    manifest: ["sync"],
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
    paths: ["src-tauri"],
    dependency: "@tauri-apps/cli",
    section: "devDependencies",
    tests: ["lint:rust", "format:rust:check"],
  },
};
export function moduleVersions(pkg) {
  const version = ({ section = "dependencies", dependency }) =>
    pkg[section][dependency];
  return {
    cli: version(modules.native),
    sqlite: version(modules.sqlite),
    firebase: version(modules.firebase),
  };
}
export function included(file, key) {
  return modules[key].paths.some((p) => p === file || file.startsWith(p + "/"));
}
export function selectFiles(list, app) {
  return list.filter(
    (f) =>
      !detailed(f) &&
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

export const exampleFile = (f) =>
  included(f, "example") || modules.example.shared.includes(f);
export const starterOnly = {
  scripts: [
    "project:inventory",
    "project:init",
    "test:starter",
    "catalog",
    "catalog:build",
  ],
  devDependencies: ["@storybook/react-vite", "storybook", "vite"],
};
export function setModule(pkg, key, version) {
  const section = pkg[modules[key].section ?? "dependencies"];
  const { dependency } = modules[key];
  if (version) section[dependency] = version;
  else delete section[dependency];
}

export function syncModule(manifest, key, source) {
  for (const section of modules[key].manifest) {
    const entries = manifest[section].filter((f) => !included(f, key));
    const restored = source?.[section].filter((f) => included(f, key)) ?? [];
    manifest[section] = [...entries, ...restored];
  }
}
