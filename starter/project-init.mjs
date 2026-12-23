import { createHash } from "node:crypto";
import { designStyleIds } from "../styles/profile-ids.mjs";
import { bundle, pack, detailed } from "../.agents/scripts/references.mjs";
import { nativePlan } from "../scripts/project/native-plan.mjs";
import { selectFiles, exampleFile } from "../scripts/project/modules.mjs";
import {
  capabilities,
  identity,
  prerequisites,
  validateFeatureName,
  validatePalette,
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

import { validate as validateNative } from "../scripts/validation/tauri-config.mjs";
import {
  configuredLanguages,
  validate as validateLocales,
} from "../scripts/validation/i18n.mjs";

const source = fileURLToPath(new URL("../", import.meta.url));
const languages = configuredLanguages(
  fs.readFileSync(path.join(source, "config/languages.ts"), "utf8"),
);
const git = (cwd, ...args) =>
  execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
  }).trimEnd();

export function settings(input) {
  const {
    name,
    slug = name
      ?.normalize("NFKD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, ""),
    identifier = "com.example." +
      "app" +
      slug?.replaceAll("-", "").slice(0, 35) +
      createHash("sha256")
        .update(JSON.stringify([name, slug]))
        .digest("hex")
        .slice(0, 12),
    version = "0.1.0",
    language = "en",
    mode = "clean",
    firebase = false,
    notifications = false,
    sqlite = false,
  } = input;
  if (!name || !identifier || !slug || !/^[a-z][a-z0-9-]*$/.test(slug))
    throw Error("Supply --name, --identifier and a lowercase --slug");
  if (
    input.validation !== undefined &&
    (input.platforms !== undefined ||
      !["full", "quick"].includes(input.validation))
  )
    throw Error("Choose --validation quick or full without --platforms");
  const platforms = [
    ...new Set(
      (input.platforms ?? (input.validation === "quick" ? "web" : "universal"))
        .split(",")
        .flatMap(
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
    !designStyleIds.includes(input.profile ?? "professional") ||
    !["clean", "example"].includes(mode) ||
    !languages.includes(language) ||
    !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version) ||
    platforms.some((p) => !targets.includes(p))
  )
    throw Error("Invalid mode, language, version or platforms");
  capabilities.parse({ platforms, sqlite, firebase, notifications });
  return identity.parse({
    name,
    slug,
    identifier,
    version,
    defaultLanguage: language,
    storagePrefix: slug,
    profile: input.profile ?? "professional",
    ...(input.palette !== undefined
      ? { palette: validatePalette(input.palette) }
      : {}),
    platforms,
    mode,
    notifications,
    firebase,
    sqlite,
  });
}

export function configure(root, app, repository = source) {
  const file = (f) => path.join(root, f);
  const read = (f) => fs.readFileSync(file(f), "utf8");
  const json = (f) => JSON.parse(read(f));
  const write = (f, s) => {
    fs.mkdirSync(path.dirname(file(f)), { recursive: true });
    fs.writeFileSync(
      file(f),
      typeof s === "string" || Buffer.isBuffer(s)
        ? s
        : JSON.stringify(s, null, 2) + "\n",
    );
  };
  for (const [f, contents] of nativePlan(root, app)) {
    if (contents === null) fs.rmSync(file(f));
    else if (Buffer.isBuffer(contents)) fs.writeFileSync(file(f), contents);
    else write(f, contents);
  }
  fs.writeFileSync(
    file(bundle),
    pack(
      distribution()
        .filter(detailed)
        .map((f) => [
          f,
          fs
            .readFileSync(path.join(source, f), "utf8")
            .replaceAll("\r\n", "\n"),
        ]),
    ),
  );
  const { platforms, sqlite, firebase, notifications, ...product } = app;
  delete product.mode;
  delete product.profile;
  delete product.palette;
  if (app.palette)
    write("config/brand.json", {
      ...json("config/brand.json"),
      palette: app.palette,
    });
  write("config/design.json", {
    ...json("config/design.json"),
    profile: app.profile,
  });
  write("config/app.json", product);
  write("config/capabilities.json", {
    platforms,
    sqlite,
    firebase,
    notifications,
  });
  const manifest = compose(app, {
    read,
    write,
    available: (f) => fs.existsSync(file(f)),
    readSource: (f) => fs.readFileSync(path.join(source, f), "utf8"),
  });
  const commit = git(repository, "rev-parse", "HEAD");
  const tag = git(repository, "tag", "--points-at", "HEAD")
    .split("\n")
    .find((t) => /^v\d+\.\d+\.\d+-template$/.test(t));
  const dirty = !!git(repository, "status", "--porcelain");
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

// Keep the first product route out of the template profile. Future releases
// regenerate only the starter, leaving this feature under product ownership.
export function firstFeature(input, app) {
  const id = input.feature;
  const titles = ["title-en", "title-es"].filter((k) => input[k] !== undefined);
  if (id === undefined) {
    if (titles.length) throw Error("Feature titles require --feature");
    return [];
  }
  validateFeatureName(id);
  const views = JSON.parse(
    fs.readFileSync(path.join(source, "config/views.json"), "utf8"),
  );
  if (
    views.some(
      (view) =>
        (view.id !== "items" || app.mode === "example") &&
        (view.id === id || view.path === "/" + id),
    )
  )
    throw Error("Feature or route already exists: " + id);
  return [
    "scripts/project/feature.mjs",
    "--name",
    id,
    "--navigation",
    "--persistence",
    "local",
    ...titles.map((k) => "--" + k + "=" + input[k]),
  ];
}

export function generate(input) {
  const app = settings(input);
  const feature = firstFeature(input, app);
  nativePlan(source, app);
  console.log(
    "Product",
    app.name,
    app.slug,
    app.identifier,
    app.platforms.join(","),
  );
  const output = path.resolve(input.out ?? path.join("..", app.slug));
  if (fs.existsSync(output)) throw Error("Choose a new output directory");
  if (fs.existsSync(path.join(source, ".template-sync.json")))
    throw Error("Run project:init from the original starter");
  const files = selectFiles(distribution(), app);
  if (feature.length)
    console.log(
      "First view /" + input.feature + " with navigation and local records",
    );
  if (input["dry-run"])
    return console.log("Preview", files.length, "files for", output);
  prerequisites(app);
  const dest = fs.mkdtempSync(path.join(path.dirname(output), ".starter-"));
  try {
    // The tour lives in the original checkout. Products use their own
    // workspace and Home, including when the optional Items example is kept.
    const entries = new Map([
      ["app/(workspace)/page.tsx", "@/features/home/public"],
      ["app/(workspace)/layout.tsx", "@/components/layout/workspace-shell"],
    ]);
    for (const f of files) {
      const src = path.join(source, f);
      fs.mkdirSync(path.dirname(path.join(dest, f)), { recursive: true });
      if (entries.has(f)) {
        const page = fs.readFileSync(src, "utf8");
        if (!page.includes('"@/starter/tour"'))
          throw Error("Unexpected starter entry in " + f);
        fs.writeFileSync(
          path.join(dest, f),
          page.replace("@/starter/tour", entries.get(f)),
        );
      } else fs.copyFileSync(src, path.join(dest, f));
    }
    configure(dest, app);
    const run = (cmd, args) =>
      execFileSync(cmd, args, {
        cwd: dest,
        stdio: "inherit",
        shell: process.platform === "win32" && cmd === "npm",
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
      "src-tauri/tauri.macos.conf.json",
      "lib/push",
    ]);
    if (app.mode === "example") {
      const file = path.join(dest, ".template-sync.json");
      const state = JSON.parse(fs.readFileSync(file));
      state.exampleFiles = Object.fromEntries(
        files.filter(exampleFile).map((f) => [f, hash(path.join(dest, f))]),
      );
      fs.writeFileSync(file, JSON.stringify(state, null, 2) + "\n");
      run(process.execPath, [
        "node_modules/prettier/bin/prettier.cjs",
        "--write",
        ".template-sync.json",
      ]);
    }
    if (feature.length) run(process.execPath, feature);
    run("npm", ["run", "hooks:install"]);
    run("npm", ["run", "check:all"]);
    if (fs.existsSync(output))
      throw Error("Output directory appeared during initialization");
    fs.renameSync(dest, output);
    console.log("Created", output, "for", app.platforms.join(", "));
    console.log(
      "Run npm run dev in that directory and open the printed URL" +
        (input.feature ? " at /" + input.feature : ""),
    );
  } catch (error) {
    fs.rmSync(dest, { recursive: true, force: true });
    throw error;
  }
}

export async function promptSettings(ask) {
  const values = {};
  const field = async (key, hint) => {
    const answer = (await ask(hint)).trim();
    if (answer) values[key] = answer;
  };
  const yes = async (hint) =>
    /^(y(es)?|s[ií]?)$/i.test((await ask(hint)).trim());
  await field("name", "Product name");
  await field("language", "Language " + languages.join("/") + " [en]");
  const setup = (
    await ask(
      "Setup: quick (web checks), full (Rust required), or advanced [quick]",
    )
  )
    .trim()
    .toLowerCase();
  if (["", "quick", "full", "n", "no"].includes(setup)) {
    values.validation = !setup || setup === "quick" ? "quick" : "full";
    return values;
  }
  if (!["advanced", "a", "yes", "y"].includes(setup))
    throw Error("Choose quick, full or advanced");
  await field(
    "validation",
    "Local checks quick/full [full] (all builds included)",
  );
  await field("slug", "Package slug [from name]");
  await field(
    "identifier",
    "Reverse domain identifier [com.example + slug and hash]",
  );
  await field("version", "Version [0.1.0]");
  await field("mode", "Mode clean/example [clean]");
  await field(
    "profile",
    "Visual profile [professional] " + designStyleIds.join(", "),
  );
  values.firebase = await yes("Include Firebase? [y/N]");
  if (values.validation !== "quick")
    values.sqlite = await yes("Enable SQLite? [y/N]");
  values.notifications = await yes("Include push notifications? [y/N]");
  await field("out", "New folder [../slug]");
  return values;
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
          "feature",
          "title-en",
          "title-es",
          "name",
          "slug",
          "identifier",
          "version",
          "language",
          "validation",
          "platforms",
          "mode",
          "profile",
          "palette",
        ].map((k) => [k, { type: "string" }]),
      ),
      "dry-run": { type: "boolean" },
      firebase: { type: "boolean" },
      notifications: { type: "boolean" },
      sqlite: { type: "boolean" },
    },
  });
  if (!process.argv.slice(2).length) {
    const term = createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    try {
      const lines = term[Symbol.asyncIterator]();
      Object.assign(
        values,
        await promptSettings(async (hint) => {
          process.stdout.write(hint + " > ");
          const line = await lines.next();
          if (line.done) throw Error("Incomplete answers");
          return line.value;
        }),
      );
    } finally {
      term.close();
    }
  }
  generate(values);
}
