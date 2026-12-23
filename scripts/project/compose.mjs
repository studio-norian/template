import { deferPush } from "./optional.mjs";
import { notificationPlan } from "./notifications.mjs";
import { configuredLanguages } from "../validation/i18n.mjs";
import {
  moduleVersions,
  sqlitePlan,
  starterOnly,
  setModule,
} from "./modules.mjs";
import { productDocs } from "./product-docs.mjs";
import { withoutFirebase, withoutFirebaseEnv } from "./transform.mjs";
export function compose(app, { read, write, available, readSource = read }) {
  const json = (f) => JSON.parse(read(f));
  const edit = (f, fn) => {
    const result = fn(read(f).replaceAll("\r\n", "\n"));
    if (!result?.trim()) throw Error("Empty transform for " + f);
    write(f, result);
  };
  for (const lang of configuredLanguages(read("config/languages.ts"))) {
    const dir = "lib/i18n/locales/" + lang + "/";
    const common = json(dir + "common.json");
    common.app = { name: app.name, shortName: app.name, stackLabel: app.slug };
    write(dir + "common.json", common);
    if (app.mode === "clean") {
      const copy = json(dir + "navigation.json");
      delete copy.nav.items;
      copy.home = {
        title: copy.nav.home,
        description:
          lang === "es"
            ? "Personaliza el idioma y la apariencia de tu espacio."
            : "Choose the language and appearance of your workspace.",
      };
      write(dir + "navigation.json", copy);
    }
  }
  if (app.mode === "clean") {
    write(
      "features/home/components/home-view.tsx",
      read("scripts/project/clean-home.tsx.txt"),
    );
    write(
      "config/views.json",
      json("config/views.json").filter((v) => v.id !== "items"),
    );
  }
  const pkg = json("package.json");
  const versions = moduleVersions(pkg);
  // Old generators did not record this override in the product.
  if (!available("scripts/project/push-firebase.ts.txt"))
    delete versions.firestore;
  if (!available("scripts/project/optional.mjs")) delete versions.motion;
  if (versions.motion && !app.motion) setModule(pkg, "motion");
  write("scripts/project/versions.json", versions);
  pkg.name = app.slug;
  pkg.version = app.version;
  edit("src-tauri/Cargo.toml", (s) =>
    s.replace(/^version = "[^"]+"/m, `version = "${app.version}"`),
  );
  if (!app.firebase) {
    edit(".env.example", (s) =>
      s.replace(
        /# Permissions come[\s\S]*?# Next.js tooling/,
        "\n# Next.js tooling",
      ),
    );
    edit(".github/workflows/builds.yml", withoutFirebaseEnv);
    setModule(pkg, "firebase");
    delete pkg.overrides["@firebase/firestore"];
    if (!Object.keys(pkg.overrides).length) delete pkg.overrides;
    edit("providers/app-providers.tsx", withoutFirebase);
    for (const k of Object.keys(pkg.scripts))
      if (k.includes("firebase")) delete pkg.scripts[k];
    edit(".agents/commands.md", (s) =>
      s.replace(
        /## Firebase\n[\s\S]*?## Native development/,
        "## Firebase\n\nFirebase disabled.\n\n## Native development",
      ),
    );
  }
  if (app.sqlite) {
    for (const [f, data] of sqlitePlan(read)) write(f, data);
  } else setModule(pkg, "sqlite");
  if (app.notifications && available("scripts/project/push-firebase.ts.txt"))
    notificationPlan(pkg, versions, read, write);
  if (!app.notifications && available("scripts/project/optional.mjs")) {
    deferPush(readSource, write);
    pkg.scripts["test:notifications"] =
      "node --test scripts/tests/notifications.test.mjs";
  }
  for (const [section, keys] of Object.entries(starterOnly))
    for (const key of keys) delete pkg[section][key];
  if (available(".github/workflows/ci.yml"))
    edit(".github/workflows/ci.yml", (text) =>
      text.replace(/\n  # Starter-only publication\n[\s\S]*$/, ""),
    );
  productDocs(app, { write, edit });
  write("package.json", pkg);
  const manifest = json("template-sync.json");
  manifest.sync = manifest.sync.filter((f) => available(f));
  write("template-sync.json", manifest);
  return manifest;
}
