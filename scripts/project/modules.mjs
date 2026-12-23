import { deferredPush } from "./optional.mjs";
import { detailed } from "../../.agents/scripts/references.mjs";
export const modules = {
  example: {
    paths: [
      "features/items",
      "app/(workspace)/items",
      // Older Example snapshots still include this file during example:remove.
      "lib/query/keys.ts",
      // Legacy Example snapshots can still own this file during example:remove.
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
    tests: ["test:unit"],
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
  notifications: {
    paths: ["lib/push", "push-server"],
    tests: ["test:notifications"],
  },
  motion: { paths: [], dependency: "motion" },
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
    motion: version(modules.motion),
    sqlite: version(modules.sqlite),
    firebase: version(modules.firebase),
    firestore: pkg.overrides?.["@firebase/firestore"],
  };
}
export function included(file, key) {
  return modules[key].paths.some((p) => p === file || file.startsWith(p + "/"));
}
export function selectFiles(list, app) {
  const defer =
    !app.notifications && list.includes("scripts/project/optional.mjs");
  return list.filter(
    (f) =>
      !detailed(f) &&
      (!defer || !deferredPush.includes(f)) &&
      (app.mode === "example" || !included(f, "example")) &&
      (app.firebase || !included(f, "firebase")),
  );
}
export function enableFeature(cargo, feature) {
  const updated = cargo.replace(
    /^(default\s*=\s*)(\[[^\n]*\])/m,
    (_, prefix, list) => {
      const flags = JSON.parse(list);
      if (flags.includes(feature))
        throw Error("Review existing feature " + feature);
      return prefix + JSON.stringify([...flags, feature]);
    },
  );
  if (updated === cargo) throw Error("Missing Cargo defaults");
  return updated;
}
export function sqlitePlan(read) {
  const cargo = "src-tauri/Cargo.toml",
    cap = "src-tauri/capabilities/default.json";
  const data = JSON.parse(read(cap)),
    before = read(cargo);
  const after = enableFeature(before, "sqlite");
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
    "check:unused",
    "agent:eval",
    "catalog:mcp",
    "test:visual",
    "test:api",
    "test:coverage",
    "test:device",
    "test:performance",
    "template:pack",
    "project:inventory",
    "project:init",
    "test:starter",
    "catalog",
    "catalog:build",
  ],
  devDependencies: [
    "knip",
    "@storybook/addon-mcp",
    "@storybook/addon-vitest",
    "@vitest/browser",
    "@vitest/browser-playwright",
    "msw",
    "@vitest/coverage-v8",
    "@storybook/react-vite",
    "storybook",
    "vite",
  ],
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
