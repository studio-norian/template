import { matches } from "./ownership.mjs";
import { readJSON } from "./state.mjs";
export const norian = {
  id: "005-norian",
  paths: [
    "app/layout.tsx",
    "app/error.tsx",
    "app/not-found.tsx",
    "app/globals.css",
    "app/loading.tsx",
    "components/layout",
    "components/shared",
    "features/home",
    "features/settings",
    "features/items",
    "lib/i18n/locales",
    "styles/brand.ts",
    "styles/brand.css",
  ],
  required: [
    "config/design.json",
    "styles/tokens.css",
    "styles/layout.module.css",
    "components/shared/patterns.tsx",
  ],
};
export const registry = [
  norian,
  { id: "001-identity", paths: ["config"], required: ["config/app.json"] },
  {
    id: "002-extensions",
    paths: [
      "public/brand",
      "styles/brand.ts",
      "providers/product-providers.tsx",
      "src-tauri/src/product.rs",
    ],
    required: [
      "styles/brand.ts",
      "providers/product-providers.tsx",
      "src-tauri/src/product.rs",
      "public/brand/icon.png",
    ],
  },
  {
    id: "003-feature-contracts",
    paths: [
      "app",
      "components",
      "features",
      "lib/i18n/locales",
      "lib/testing",
      "stores",
      "testing",
      "providers/testing",
      ".agents/state",
      ".agents/docs",
      "docs/README.md",
      "README.md",
    ],
    required: ["config/views.json"],
  },
  {
    id: "004-capabilities",
    paths: ["config/capabilities.json"],
    required: ["config/capabilities.json"],
  },
];
export function migratePath(file, ctx) {
  return (
    (ctx.norian && matches(norian.paths, file)) ||
    (ctx.bootstrap && registry.some((m) => matches(m.paths, file)))
  );
}
// The original starter shipped Items and a literal i18next default. Read the
// committed source without executing product code or importing its environment.
export function legacyProfile(git) {
  const paths = new Set(
    git("ls-tree", "-r", "--name-only", "-z", "HEAD").split("\0"),
  );
  const example =
    paths.has("testing/example-audit.mjs") ||
    (paths.has("app/(workspace)/items/page.tsx") &&
      paths.has("features/items/components/items-page.tsx"));
  const locale =
    !paths.has("config/app.json") &&
    paths.has("lib/i18n/index.ts") &&
    git
      .text("HEAD", "lib/i18n/index.ts")
      .match(
        /^export\s+const\s+defaultLanguage(?:\s*:\s*SupportedLanguage)?\s*=\s*["'](en|es)["']/m,
      );
  return {
    mode: example ? "example" : "clean",
    ...(locale ? { defaultLanguage: locale[1] } : {}),
  };
}
export function inspect(root) {
  const pkg = readJSON(root, "package.json", {});
  const native = readJSON(root, "src-tauri/tauri.conf.json", {});
  const app = readJSON(root, "config/app.json", null);
  const permissions =
    readJSON(root, "src-tauri/capabilities/default.json", {}).permissions ?? [];
  const caps = readJSON(root, "config/capabilities.json", null);
  return {
    ...(app ?? {
      name: native.productName,
      slug: pkg.name,
      identifier: native.identifier,
      defaultLanguage: "en",
      version: pkg.version,
      storagePrefix: "template",
    }),
    ...(caps ?? {
      platforms: app?.platforms ?? [
        "web",
        "macos",
        "windows",
        "linux",
        "android",
        "ios",
      ],
      firebase: app?.firebase ?? Boolean(pkg.dependencies?.firebase),
      notifications: app?.notifications ?? false,
      sqlite:
        app?.sqlite ??
        permissions.some((p) => String(p.identifier ?? p).startsWith("sql:")),
    }),
  };
}
export function verifyMigrations(root, applied, files) {
  for (const m of registry)
    if (applied.includes(m.id)) {
      for (const f of m.required)
        if (!files.has(f))
          throw Error("Incomplete migration " + m.id + ": " + f);
    }
  if (
    applied.length &&
    readJSON(root, "package.json", {}).scripts?.["project:init"]
  )
    throw Error("Product contains starter-only scripts");
}
