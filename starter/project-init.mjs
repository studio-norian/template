import { selectFiles } from "../scripts/project/modules.mjs";
import {
  capabilities,
  prerequisites,
  targets,
} from "../scripts/project/config.mjs";
import { register } from "../scripts/project/registry.mjs";
import { hash } from "../scripts/project/files.mjs";
import { compose } from "../scripts/project/compose.mjs";
import { distribution } from "./inventory.mjs";

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createInterface } from "node:readline/promises";
import { parseArgs } from "node:util";
import { fileURLToPath } from "node:url";
import { identityPlan } from "../scripts/native-identity.mjs";
import { validate as validateNative } from "../scripts/validation/tauri-config.mjs";
import { validate as validateLocales } from "../scripts/validation/i18n.mjs";

const source = fileURLToPath(new URL("../", import.meta.url));
const git = (...args) =>
  execFileSync("git", args, {
    cwd: source,
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
  }).trimEnd();

export function settings(input) {
  const {
    name,
    identifier,
    slug,
    version = "0.1.0",
    language = "en",
    mode = "clean",
    firebase = false,
    sqlite = false,
  } = input;
  if (!name || !identifier || !slug || !/^[a-z][a-z0-9-]*$/.test(slug))
    throw Error("Supply --name, --identifier and a lowercase --slug");
  const platforms = [
    ...new Set(
      (input.platforms ?? "universal").split(",").flatMap(
        (s) =>
          ({
            universal: targets,
            mobile: ["web", "android", "ios"],
            desktop: ["web", "linux", "macos", "windows"],
          })[s.trim()] ?? [s.trim()],
      ),
    ),
  ];
  if (
    ![
      "professional",
      "enterprise-dense",
      "minimal",
      "editorial",
      "consumer",
      "premium",
      "mobile-first",
      "dashboard",
      "mantine-default",
      "material-inspired",
      "fluent-inspired",
      "minimal-editorial",
    ].includes(input.profile ?? "professional") ||
    !["clean", "example"].includes(mode) ||
    !["en", "es"].includes(language) ||
    !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version) ||
    platforms.some(
      (p) =>
        !["web", "macos", "windows", "linux", "android", "ios"].includes(p),
    )
  )
    throw Error("Invalid mode, language, version or platforms");
  capabilities.parse({ platforms, sqlite, firebase });
  return {
    name,
    slug,
    identifier,
    version,
    defaultLanguage: language,
    storagePrefix: slug,
    profile: input.profile ?? "professional",
    platforms,
    mode,
    firebase,
    sqlite,
  };
}

export function configure(root, app) {
  const file = (f) => path.join(root, f);
  const read = (f) => fs.readFileSync(file(f), "utf8");
  const json = (f) => JSON.parse(read(f));
  const write = (f, s) => {
    fs.mkdirSync(path.dirname(file(f)), { recursive: true });
    fs.writeFileSync(
      file(f),
      typeof s === "string" ? s : JSON.stringify(s, null, 2) + "\n",
    );
  };
  const remove = (f) => fs.rmSync(file(f), { recursive: true, force: true });
  const edit = (f, fn) => {
    const before = read(f);
    const after = fn(before);
    if (typeof after !== "string" || !after.trim())
      throw Error("Empty transform for " + f);
    write(f, after);
  };
  const plan = identityPlan(root, app.name, app.identifier);
  for (const [f, contents] of plan.changes)
    write(f === plan.from ? plan.to : f, contents);
  if (plan.from !== plan.to) remove(plan.from);
  const pkg = json("package.json");
  const old = pkg.version;

  const { platforms, sqlite, firebase, ...product } = app;
  delete product.mode;
  delete product.profile;
  write("config/design.json", {
    ...json("config/design.json"),
    profile: app.profile,
  });
  write("config/app.json", product);
  write("config/capabilities.json", { platforms, sqlite, firebase });
  const config = json("src-tauri/tauri.conf.json");
  config.version = app.version;
  write("src-tauri/tauri.conf.json", config);
  edit("src-tauri/Cargo.lock", (s) =>
    s.replace(
      `name = "app"\nversion = "${old}"`,
      `name = "app"\nversion = "${app.version}"`,
    ),
  );
  for (const f of [
    "src-tauri/gen/apple/project.yml",
    "src-tauri/gen/apple/app_iOS/Info.plist",
  ])
    edit(f, (s) =>
      s.replace(
        /(CFBundle(?:ShortVersionString|Version)(?:<\/key>\s*<string>|:\s*"?))[0-9.]+/g,
        (_, prefix) => prefix + app.version,
      ),
    );
  for (const lang of ["en", "es"]) {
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
  const manifest = compose(app, {
    read,
    write,
    available: (f) => fs.existsSync(file(f)),
  });
  const commit = git("rev-parse", "HEAD");
  const tag = git("tag", "--points-at", "HEAD")
    .split("\n")
    .find((t) => /^v\d+\.\d+\.\d+-template$/.test(t));
  const dirty = !!git("status", "--porcelain");
  if (dirty)
    console.log(
      "Local changes detected. Verify the release baseline before the first sync.",
    );
  write(".template-sync.json", {
    template: manifest.template,
    version: dirty ? null : (tag ?? commit),
    sourceCommit: commit,
    modified: dirty,
    profile: app,
  });
  const planViews = new Map();
  register(planViews, root);
  for (const [f, data] of planViews) write(f, data);
  const errors = [...validateNative(root), ...validateLocales(root)];
  if (errors.length) throw Error(errors.join("\n"));
}

export function generate(input) {
  const app = settings(input);
  identityPlan(source, app.name, app.identifier);
  const dest = path.resolve(input.out ?? path.join("..", app.slug));
  if (fs.existsSync(dest)) throw Error("Choose a new output directory");
  if (fs.existsSync(path.join(source, ".template-sync.json")))
    throw Error("Run project:init from the original starter");
  prerequisites(app);
  const files = selectFiles(distribution(), app);
  fs.mkdirSync(dest);
  try {
    for (const f of files) {
      const src = path.join(source, f);
      fs.mkdirSync(path.dirname(path.join(dest, f)), { recursive: true });
      fs.copyFileSync(src, path.join(dest, f));
    }
    configure(dest, app);
    const run = (cmd, args) =>
      execFileSync(cmd, args, {
        cwd: dest,
        stdio: "inherit",
        shell: process.platform === "win32",
      });
    run("git", ["init", "-q", "--template=", "-b", "main"]);
    run("npm", [
      "install",
      "--prefer-offline",
      "--no-fund",
      "--no-audit",
      "--ignore-scripts",
    ]);
    run(process.execPath, [
      "node_modules/prettier/bin/prettier.cjs",
      "--write",
      "--log-level",
      "error",
      "config",
      "lib/i18n",
      "providers/app-providers.tsx",
      "features/home",
      "README.md",
      ".github/workflows/builds.yml",
      "package.json",
      "template-sync.json",
      ".template-sync.json",
      "src-tauri/tauri.conf.json",
      "src-tauri/capabilities/default.json",
    ]);
    if (app.mode === "example") {
      const file = path.join(dest, ".template-sync.json");
      const state = JSON.parse(fs.readFileSync(file));
      state.exampleFiles = Object.fromEntries(
        files
          .filter((f) =>
            /^(features\/items\/|app\/\(workspace\)\/items\/|testing\/example-audit|testing\/e2e\/items\.|features\/home\/components\/home-view.tsx|lib\/i18n\/locales\/[^/]+\/(items|navigation)\.json|lib\/query\/keys.ts)/.test(
              f,
            ),
          )
          .map((f) => [f, hash(path.join(dest, f))]),
      );
      fs.writeFileSync(file, JSON.stringify(state, null, 2) + "\n");
      run(process.execPath, [
        "node_modules/prettier/bin/prettier.cjs",
        "--write",
        ".template-sync.json",
      ]);
    }
    run("npm", ["run", "hooks:install"]);
    run("npm", ["run", "check:all"]);
    console.log("Created", dest, "for", app.platforms.join(", "));
  } catch (error) {
    console.error("Incomplete output retained for inspection:", dest);
    throw error;
  }
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const { values } = parseArgs({
    options: {
      ...Object.fromEntries(
        [
          "out",
          "name",
          "slug",
          "identifier",
          "version",
          "language",
          "platforms",
          "mode",
          "profile",
        ].map((k) => [k, { type: "string" }]),
      ),
      firebase: { type: "boolean" },
      sqlite: { type: "boolean" },
    },
  });
  if (!process.argv.slice(2).length) {
    const term = createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    try {
      for (const [key, hint] of Object.entries({
        name: "Product name",
        slug: "Package slug",
        identifier: "Reverse domain identifier",
        version: "Version [0.1.0]",
        language: "Language en/es [en]",
        platforms:
          "Targets web,macos,linux,windows,android,ios or desktop/mobile/universal [universal]",
        mode: "Mode clean/example [clean]",
        profile: "Visual profile [professional]",
        firebase: "Include Firebase? [y/N]",
        sqlite: "Enable SQLite? [y/N]",
        out: "New folder [../slug]",
      })) {
        const answer = (await term.question(hint + " > ")).trim();
        if (answer)
          values[key] = ["firebase", "sqlite"].includes(key)
            ? /^y(es)?$/i.test(answer)
            : answer;
      }
    } finally {
      term.close();
    }
  }
  generate(values);
}
