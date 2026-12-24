import { primaryShadeSchema } from "../../styles/profile-ids.mjs";
import { distributable, distribution } from "../inventory.mjs";
import {
  productEntry,
  withoutFirebase,
} from "../../scripts/project/transform.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { JSDOM } from "jsdom";
import { run } from "../../scripts/template-sync.mjs";
import {
  projectRoot,
  json,
  exists,
  read,
} from "../../scripts/validation/common.mjs";

const cache = path.join(projectRoot, "src-tauri/target");
function assertProductEntries(root) {
  assert.match(
    read(root, "app/(workspace)/page.tsx"),
    /@\/features\/home\/public/,
  );
  assert.match(
    read(root, "app/(workspace)/layout.tsx"),
    /@\/components\/layout\/workspace-shell/,
  );
  assert.equal(fs.existsSync(path.join(root, "starter/tour")), false);
}

function fixture(t) {
  fs.mkdirSync(cache, { recursive: true });
  const dir = fs.mkdtempSync(path.join(cache, "starter-"));
  t.after(() => {
    const cwd = path.join(dir, "product");
    if (fs.existsSync(path.join(cwd, ".git/template-update/owned")))
      run(["abort"], { cwd });
    fs.rmSync(dir, { recursive: true, force: true });
  });
  return path.join(dir, "product");
}

for (const example of [false, true]) {
  test(
    example ? "Example with Firebase and SQLite" : "Clean in Spanish",
    (t) => {
      const root = fixture(t);
      const options = example
        ? ["--mode", "example", "--sqlite", "--firebase"]
        : ["--language", "es", "--platforms", "web", "--palette", "nord"];
      const env = { ...process.env, CARGO_TARGET_DIR: cache };
      // The generated project runs its own node:test processes.
      delete env.NODE_TEST_CONTEXT;
      execFileSync(
        process.execPath,
        [
          "starter/project-init.mjs",
          "--name",
          "Blue Sky",
          "--slug",
          "blue-sky",
          "--version",
          "1.2.3",
          "--identifier",
          "io.blue.sky",
          "--out",
          root,
          ...options,
        ],
        {
          cwd: projectRoot,
          stdio: "inherit",
          env,
        },
      );
      assertProductEntries(root);
      assert.deepEqual(fs.readdirSync(path.join(root, "testing/e2e")), [
        "fixtures.ts",
      ]);
      assert.equal(exists(root, "out/index.html"), false);
      if (example) {
        execFileSync("npm", ["run", "web:build"], {
          cwd: root,
          env,
          stdio: "inherit",
          shell: process.platform === "win32",
        });
      } else {
        execFileSync(process.execPath, ["scripts/ui-audit.mjs"], {
          cwd: root,
          stdio: "inherit",
          env,
        });
        const audit = json(root, ".ui-audit/report.json");
        assert.deepEqual(audit.languages, ["en", "es"]);
        assert.equal(audit.results.length, 60);
        fs.cpSync(
          path.join(root, ".ui-audit"),
          path.join(projectRoot, ".ui-audit/clean"),
          { recursive: true },
        );
      }
      const cli = (...args) =>
        execFileSync(process.execPath, args, {
          cwd: root,
          env,
          stdio: "inherit",
        });
      if (!example) {
        assert.ok(exists(root, "src-tauri/src/product.rs"));
        assert.ok(exists(root, "node_modules/@tauri-apps/cli/tauri.js"));
        for (const target of [
          "desktop",
          "android",
          ...(process.platform === "darwin" ? ["ios:simulator"] : []),
        ])
          cli("scripts/native.mjs", "build", target, "--help");
        assert.ok(exists(root, ".agents/skills/references.gz"));
        const topic = "use-git/references/remotes.md";
        assert.equal(
          execFileSync(
            process.execPath,
            [".agents/scripts/references.mjs", topic],
            { cwd: root, encoding: "utf8" },
          ),
          read(projectRoot, ".agents/skills/" + topic),
        );
        cli("scripts/project/manage.mjs", "doctor");
        cli("scripts/project/manage.mjs", "rename", "--name", "Clínica Ágil");
        const baseline = read(root, ".template-sync.json");
        assert.equal(json(root, "config/brand.json").palette, "nord");
        const manage = "scripts/project/manage.mjs";
        for (const [part, version] of [
          ["patch", "1.2.4"],
          ["minor", "1.3.0"],
          ["major", "2.0.0"],
        ]) {
          cli(manage, "version", "--bump", part);
          assert.equal(json(root, "config/app.json").version, version);
          assert.equal(
            json(root, "package-lock.json").packages[""].version,
            version,
          );
        }
        cli(manage, "configure", "--palette", "dracula", "--scheme", "auto");
        assert.equal(json(root, "config/brand.json").palette, "dracula");
        for (const args of [
          ["configure", "--palette", "invalid"],
          ["version", "--set", "01.0.0"],
          ["version", "--template", "1.0.0"],
        ]) {
          assert.throws(() =>
            execFileSync(process.execPath, [manage, ...args], {
              cwd: root,
              env,
              stdio: "pipe",
            }),
          );
        }
        assert.equal(read(root, ".template-sync.json"), baseline);
        assert.equal(json(root, "config/brand.json").palette, "dracula");
        cli("scripts/project/manage.mjs", "version", "--set", "2.1.0");
        cli("scripts/check-project.mjs", "tauri-config");
        cli("scripts/project/manage.mjs", "version", "--set", "1.2.3");
        cli(
          "scripts/project/feature.mjs",
          "--name",
          "customers",
          "--title-es",
          "Clientes",
          "--navigation",
          "--form",
          "--persistence",
          "local",
        );
        assert.equal(exists(root, "testing/e2e/customers.spec.ts"), false);
        cli(
          "scripts/project/feature.mjs",
          "--name",
          "orders",
          "--e2e",
          "--dry-run",
        );
        cli(
          "scripts/project/activate.mjs",
          "module",
          "--name",
          "firebase",
          "--source",
          projectRoot,
          "--dry-run",
        );
        cli(
          "scripts/project/activate.mjs",
          "platform",
          "--target",
          "android",
          "--dry-run",
        );
        assert.deepEqual(json(root, "config/capabilities.json").platforms, [
          "web",
        ]);
        cli("scripts/check-all.mjs");
        assert.equal(
          json(root, "src-tauri/tauri.conf.json").productName,
          "Clínica Ágil",
        );
        assert.equal(json(root, "src-tauri/tauri.conf.json").version, "1.2.3");
        assert.ok(
          exists(
            root,
            "src-tauri/gen/android/app/src/main/java/io/blue/sky/MainActivity.kt",
          ),
        );
        cli("scripts/project/manage.mjs", "doctor");
      } else {
        const file = path.join(root, "features/items/public.ts"),
          original = fs.readFileSync(file);
        fs.appendFileSync(file, "// product customization");
        assert.throws(() =>
          execFileSync(
            process.execPath,
            ["scripts/project/example.mjs", "--write"],
            { cwd: root, env, stdio: "pipe" },
          ),
        );
        fs.writeFileSync(file, original);
        cli("scripts/project/example.mjs", "--dry-run");
      }
      const pkg = json(root, "package.json");
      assert.ok(!pkg.scripts["project:init"] && !pkg.scripts["test:starter"]);
      assert.ok(!exists(root, "starter"));
      assert.doesNotMatch(
        read(root, ".github/workflows/ci.yml"),
        /starter\/release|contents: write/,
      );
      assert.ok(!pkg.devDependencies.storybook && !pkg.scripts.catalog);
      assert.equal(json(root, "config/design.json").profile, "professional");
      assert.ok(!pkg.scripts["project:inventory"]);
      assert.match(read(root, "README.md"), /Blue Sky/);
      assert.equal(pkg.name, "blue-sky");
      assert.ok(!pkg.dependencies.motion);
      assert.ok(exists(root, "scripts/project/notifications.gz"));
      assert.ok(!exists(root, "push-server"));
      assert.ok(!exists(root, "public/push-worker.js"));
      assert.ok(!exists(root, "lib/platform/push.ts"));
      cli(
        "scripts/project/activate.mjs",
        "module",
        "--name",
        "notifications",
        "--dry-run",
      );
      cli(
        "scripts/project/activate.mjs",
        "module",
        "--name",
        "motion",
        "--dry-run",
      );
      assert.ok(!exists(root, "push-server"));
      assert.equal(pkg.version, "1.2.3");
      assert.equal(!!pkg.dependencies.firebase, example);
      assert.equal(!!pkg.dependencies["@tauri-apps/plugin-sql"], example);
      assert.equal(exists(root, "features/items"), example);
      assert.equal(exists(root, "out/items.html"), example);
      if (example) {
        cli("scripts/project/example.mjs", "--write");
        cli("scripts/check-project.mjs", "i18n");
        cli("scripts/check-project.mjs", "architecture");
        assert.ok(!exists(root, "features/items/public.ts"));
      }
      assert.ok(exists(root, ".template-sync.json"));
      assert.ok(!exists(root, ".env.local"));
      for (const page of [
        "index",
        "settings",
        "404",
        ...(example ? ["items"] : []),
      ]) {
        const doc = new JSDOM(read(root, "out/" + page + ".html")).window
          .document;
        assert.equal(doc.documentElement.lang, example ? "en" : "es");
        assert.ok(doc.querySelector("h1")?.textContent.trim(), page);
        assert.ok(doc.links.length, page);
      }
    },
  );
}

test("historical migration reproduces the released tree without running old code", (t) => {
  const source = path.resolve(process.env.TEMPLATE_TEST_REPO ?? projectRoot);
  const git = (cwd, ...args) =>
    execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
  const from = "v0.1.0-template",
    to = "v0.2.0-template";
  const tags = git(source, "tag", "--list").split("\n");
  if (
    !process.env.TEMPLATE_TEST_REPO &&
    ![from, to].every((tag) => tags.includes(tag))
  )
    return t.skip("Historical tags unavailable");
  const root = fixture(t);
  git(
    projectRoot,
    "clone",
    "-q",
    "--no-hardlinks",
    "--no-checkout",
    source,
    root,
  );
  git(root, "checkout", "-q", "--detach", from);
  let verified = false;
  const status = run(["--no-fetch", "--from", from, "--to", to, "--apply"], {
    cwd: root,
    log: () => {},
    verifyMigration(dir) {
      execFileSync(
        "npm",
        [
          "install",
          "--ignore-scripts",
          "--package-lock-only",
          "--no-fund",
          "--no-audit",
          "--prefer-offline",
        ],
        { cwd: dir, shell: process.platform === "win32" },
      );
      git(dir, "add", "--", "package-lock.json");
      assert.equal(git(dir, "diff", "--name-only", to), "");
      assert.equal(git(dir, "diff", "--cached", "--name-only", to), "");
      verified = true;
    },
  });
  assert.equal(status, 0);
  assert.ok(verified);
  assert.equal(json(root, ".template-sync.json").version, to);
});

import { selectFiles } from "../../scripts/project/modules.mjs";
import {
  settings,
  generate,
  configure,
  promptSettings,
  firstFeature,
} from "../project-init.mjs";
test("initialization defaults to a clean universal project and refuses destructive destinations", (t) => {
  const input = {
    name: "Example",
    slug: "example",
    identifier: "org.example.app",
  };
  const app = settings(input);
  assert.deepEqual(app.platforms, [
    "web",
    "macos",
    "windows",
    "linux",
    "android",
    "ios",
  ]);
  assert.equal(app.mode, "clean");
  assert.equal(app.sqlite, false);
  assert.equal(app.firebase, false);
  for (const invalid of [
    { slug: "../app" },
    { version: "01.0.0" },
    { language: "zz" },
    { platforms: "unknown" },
    { mode: "unknown" },
  ])
    assert.throws(() => settings({ ...input, ...invalid }));
  const root = fixture(t);
  fs.mkdirSync(root);
  fs.writeFileSync(path.join(root, "sentinel"), "original");
  assert.throws(
    () => generate({ ...input, out: root }),
    /new output directory/,
  );
  assert.equal(read(root, "sentinel"), "original");
});

test("distribution rejects private paths and arbitrary local scripts", () => {
  for (const name of [
    "../app",
    ".env.local",
    "starter/project-init.mjs",
    "src-tauri/target/output",
    "keys/signing.p12",
  ])
    assert.ok(!distributable(name));
  assert.ok(!distribution().includes("scripts/untracked-local-only.mjs"));
});
test("provider transformation preserves children across formatting changes", () => {
  const source =
    "import { FirebaseProvider } from './firebase-provider';\nconst content=<Shell><FirebaseProvider> {children} </FirebaseProvider></Shell>";
  assert.match(withoutFirebase(source), /<Shell> \{children\} <\/Shell>/);
  assert.throws(() => withoutFirebase("const empty = 1"));
});

test("upgrade a customized generated web product without resurrecting optional modules", (t) => {
  const repo = fixture(t),
    product = fixture(t);
  const git = (dir, ...args) =>
    execFileSync("git", args, {
      cwd: dir,
      encoding: "utf8",
      env: Object.fromEntries(
        Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_")),
      ),
    }).trim();
  const put = (dir, file, value) => {
    const full = path.join(dir, file);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, value);
  };
  const checkpoint = (dir, message) => {
    git(dir, "add", "-f", "--", ".");
    git(
      dir,
      "-c",
      "user.name=Fixture",
      "-c",
      "user.email=test@example.com",
      "commit",
      "-qm",
      message,
    );
  };
  const init = (dir) => {
    fs.mkdirSync(dir);
    git(dir, "init", "--template=", "-q", "-b", "main");
  };
  init(repo);
  init(product);
  const app = settings({
    name: "Blue Sky",
    slug: "blue-sky",
    identifier: "io.blue.sky",
    platforms: "web",
  });
  for (const file of distribution()) {
    let value = fs.readFileSync(path.join(projectRoot, file));
    if (file.endsWith(".bat"))
      value = value.toString().replace(/\r?\n/g, "\r\n");
    put(repo, file, value);
    if (selectFiles([file], app).length) put(product, file, value);
  }
  put(
    repo,
    "starter/distribution.json",
    read(projectRoot, "starter/distribution.json"),
  );
  checkpoint(repo, "base");
  git(repo, "tag", "v1.0.0-template");
  configure(product, app, repo);
  assertProductEntries(product);
  const baseline = json(product, ".template-sync.json");
  assert.equal(baseline.version, "v1.0.0-template");
  assert.equal(baseline.sourceCommit, git(repo, "rev-parse", "HEAD"));
  const custom = "export const customer = 1;\n";
  put(product, "features/customers/public.ts", custom);
  put(product, "config/brand.json", '{"shortName":"Brand"}\n');
  const pkg = json(product, "package.json");
  pkg.scripts.product = "node product.mjs";
  put(product, "package.json", JSON.stringify(pkg, null, 2) + "\n");
  put(
    product,
    "config/design.json",
    JSON.stringify({
      ...json(product, "config/design.json"),
      profile: "premium",
    }),
  );
  checkpoint(product, "customized product");
  const release = json(repo, "package.json");
  release.dependencies.firebase = "99.0.0";
  release.scripts = { "check:release": "node release.mjs", ...release.scripts };

  put(repo, "package.json", JSON.stringify(release, null, 2) + "\n");
  put(
    repo,
    "providers/app-providers.tsx",
    read(repo, "providers/app-providers.tsx").replace(
      "<FirebaseProvider>",
      '<FirebaseProvider mode="new">',
    ),
  );
  put(repo, "lib/firebase/extra.ts", "export {}");
  put(repo, "config/brand.json", "{}");
  checkpoint(repo, "new release");
  git(repo, "tag", "v1.1.0-template");
  const args = [
    "--from",
    "v1.0.0-template",
    "--to",
    "v1.1.0-template",
    "--template",
    repo,
  ];
  const opts = { cwd: product, verifyMigration: () => {}, log: () => {} };
  assert.equal(run(args, opts), 0);
  assert.equal(git(product, "status", "--porcelain"), "");
  assert.equal(run([...args, "--apply"], opts), 0);
  assert.equal(read(product, "features/customers/public.ts"), custom);
  assert.equal(json(product, "config/brand.json").shortName, "Brand");
  assert.equal(json(product, "config/design.json").profile, "premium");
  assert.equal(
    json(product, "package.json").scripts.product,
    "node product.mjs",
  );
  assert.equal(
    json(product, "package.json").scripts["check:release"],
    "node release.mjs",
  );
  assert.ok(!exists(product, "lib/firebase"));
  assert.ok(!json(product, "package.json").dependencies.firebase);
  assert.equal(json(product, ".template-sync.json").profile.mode, "clean");
});

test("all profiles preserve every desktop and mobile source", () => {
  const list = distribution();
  for (const platforms of ["web", "desktop", "mobile", "universal"]) {
    for (const mode of ["clean", "example"])
      for (const firebase of [false, true])
        for (const sqlite of [false, true]) {
          const input = {
            name: "Clínica Ágil",
            slug: "clinica",
            identifier: "io.blue.sky",
            platforms,
            mode,
            firebase,
            sqlite,
          };
          if (platforms === "web" && sqlite) {
            assert.throws(() => settings(input));
            continue;
          }
          const app = settings(input);
          const paths = selectFiles(list, app);
          assert.equal(
            paths.includes("features/items/public.ts"),
            mode === "example",
          );
          assert.equal(
            paths.includes("providers/firebase-provider.tsx"),
            firebase,
          );
          assert.deepEqual(
            paths.filter((f) => f.startsWith("src-tauri/")),
            list.filter((f) => f.startsWith("src-tauri/")),
          );
          assert.equal(app.platforms.length > 1, platforms !== "web");
        }
  }
});

test("migrate a v0.2 product to the current distribution", (t) => {
  const source = path.resolve(process.env.TEMPLATE_TEST_REPO ?? projectRoot);
  const git = (cwd, ...args) =>
    execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
  const from = "v0.2.0-template",
    to = "v999999.0.0-template";
  if (!git(source, "tag", "--list", from))
    return t.skip("Historical release unavailable");
  const repo = fixture(t);
  git(
    projectRoot,
    "clone",
    "-q",
    "--no-hardlinks",
    "--no-checkout",
    source,
    repo,
  );
  git(repo, "checkout", "-q", "--detach", from);
  git(repo, "rm", "-qr", "--", ".");
  for (const file of [...distribution(), "starter/distribution.json"]) {
    fs.mkdirSync(path.dirname(path.join(repo, file)), { recursive: true });
    if (file.endsWith(".bat"))
      fs.writeFileSync(
        path.join(repo, file),
        read(projectRoot, file).replace(/\r?\n/g, "\r\n"),
      );
    else fs.copyFileSync(path.join(projectRoot, file), path.join(repo, file));
  }
  git(repo, "add", "--", ".");
  git(
    repo,
    "-c",
    "user.name=Fixture",
    "-c",
    "user.email=test@example.com",
    "commit",
    "-qm",
    "test: simulate next release",
  );
  git(repo, "tag", to);
  git(repo, "checkout", "-q", "--detach", from);
  // A legacy product may have replaced the entire example domain before
  // profiles existed. Rehearse this separately from the pristine upgrade.
  const custom = fixture(t);
  git(repo, "clone", "-q", "--no-hardlinks", "--template=", repo, custom);
  git(
    custom,
    "rm",
    "-qr",
    "--",
    "features/items",
    "features/home",
    "app/(workspace)/items",
  );
  const route = path.join(custom, "app/reports/page.tsx");
  fs.mkdirSync(path.dirname(route), { recursive: true });
  fs.writeFileSync(route, "export default function Reports(){return null}");
  fs.writeFileSync(
    path.join(custom, "lib/i18n/index.ts"),
    read(custom, "lib/i18n/index.ts").replace(
      'SupportedLanguage = "en"',
      'SupportedLanguage = "es"',
    ),
  );
  git(custom, "add", "--", ".");
  git(
    custom,
    "-c",
    "user.name=Fixture",
    "-c",
    "user.email=test@example.com",
    "commit",
    "-qm",
    "test: replace starter routes",
  );
  let report;
  assert.equal(
    run(["plan", "--json", "--no-fetch", "--from", from, "--to", to], {
      cwd: custom,
      log: (m) => (report = JSON.parse(m)),
      logError: (m) => assert.equal(m, "Review required"),
    }),
    1,
  );
  assert.equal(report.profile.mode, "clean");
  assert.equal(report.profile.defaultLanguage, "es");
  const views = report.rows.find((r) => r.file === "config/views.json");
  assert.equal(views.action, "review");
  assert.ok(
    !JSON.parse(git(custom, "cat-file", "blob", views.next)).some(
      (v) => v.id === "items",
    ),
  );
  assert.equal(
    report.rows.find((r) => r.file === "features/home/public.ts").action,
    "preserve",
  );
  assert.ok(
    !report.rows.some(
      (r) =>
        r.file === "testing/e2e/items.spec.ts" &&
        r.action === "patch" &&
        r.next,
    ),
  );
  assert.equal(git(custom, "status", "--porcelain"), "");
  const status = run(["--no-fetch", "--from", from, "--to", to, "--apply"], {
    cwd: repo,
    log: (m) => {
      if (/review |conflict /.test(m)) console.log(m);
    },
    verifyMigration(dir) {
      assertProductEntries(dir);
      assert.equal(json(dir, "config/capabilities.json").sqlite, true);
      assert.ok(!json(dir, "package.json").scripts["project:init"]);
      assert.ok(exists(dir, "config/views.json"));
      assert.ok(exists(dir, ".template/overrides.json"));
      const env = { ...process.env, CARGO_TARGET_DIR: cache };
      delete env.NODE_TEST_CONTEXT;
      execFileSync(
        process.execPath,
        [
          "--input-type=module",
          "-e",
          'import {verifyProject} from "./scripts/template/validation.mjs"; verifyProject(process.argv[1])',
          dir,
        ],
        { cwd: projectRoot, stdio: "inherit", env },
      );
    },
  });
  assert.equal(status, 0);
  assert.equal(json(repo, ".template-sync.json").migrations.length, 6);
});

test("quick start needs three answers and preserves advanced overrides", async () => {
  const answers = ["Clínica Ágil", "es", ""];
  const quick = settings(await promptSettings(async () => answers.shift()));
  assert.equal(answers.length, 0);
  assert.equal(quick.slug, "clinica-agil");
  assert.match(quick.identifier, /^com\.example\.appclinicaagil[a-f0-9]{12}$/);
  assert.deepEqual(quick.platforms, ["web"]);
  const full = ["Studio", "en", "full"];
  assert.equal(
    settings(await promptSettings(async () => full.shift())).platforms.length,
    6,
  );
  assert.equal(quick.defaultLanguage, "es");
  const advanced = [
    "Blue Sky",
    "",
    "yes",
    "quick",
    "blue",
    "org.blue.app",
    "2.3.4",
    "example",
    "minimal",
    "yes",
    "yes",
    "../blue",
  ];
  const input = await promptSettings(async () => advanced.shift());
  assert.equal(input.out, "../blue");
  assert.equal(settings(input).notifications, true);
  assert.equal(settings(input).firebase, true);
  assert.equal(settings(input).profile, "minimal");
  assert.equal(settings(input).identifier, "org.blue.app");
  assert.throws(() => settings({ ...input, profile: "unknown" }));
});

test("packed references retain their contents and reject traversal", () => {
  const topic = "use-git/references/remotes.md";
  const cli = ".agents/scripts/references.mjs";
  assert.equal(
    execFileSync(process.execPath, [cli, topic], { encoding: "utf8" }),
    read(projectRoot, ".agents/skills/" + topic),
  );
  assert.throws(() =>
    execFileSync(
      process.execPath,
      [cli, "use-git/references/../../../AGENTS.md"],
      { stdio: "pipe" },
    ),
  );
});

test("portable identities and validation presets keep builds available", (t) => {
  const name = "Class";
  assert.equal(settings({ name }).identifier, settings({ name }).identifier);
  assert.notEqual(
    settings({ name: "MiApp" }).identifier,
    settings({ name: "Mi App" }).identifier,
  );
  for (const identifier of [
    "com.example.class",
    "com.when.app",
    "org.example.null",
  ])
    assert.throws(() => settings({ name, identifier }), /identifier/);
  assert.throws(() => settings({ name, validation: "fast" }));
  assert.throws(() =>
    settings({ name, validation: "quick", platforms: "web" }),
  );
  const quick = settings({ name, validation: "quick" });
  assert.deepEqual(quick.platforms, ["web"]);
  assert.deepEqual(
    selectFiles(distribution(), quick),
    selectFiles(distribution(), settings({ name, validation: "full" })),
  );
  const out = fixture(t);
  generate({ name, out, "dry-run": true });
  assert.equal(fs.existsSync(out), false);
});

test("first feature is opt-in, product-owned and safe to preview", () => {
  const input = {
    name: "Agenda",
    validation: "quick",
    feature: "contacts",
    "title-es": "Contactos",
  };
  const app = settings(input);
  assert.ok(!("feature" in app));
  assert.deepEqual(firstFeature({}, app), []);
  assert.throws(
    () => firstFeature({ "title-es": "Nombre" }, app),
    /require --feature/,
  );
  for (const feature of [
    "home",
    "settings",
    "../app",
    "constructor",
    "--dry-run",
    "bad name",
    "not-found",
  ]) {
    assert.throws(
      () => firstFeature({ feature }, app),
      /already exists|kebab-case/,
    );
  }
  assert.throws(
    () => firstFeature({ feature: "items" }, { ...app, mode: "example" }),
    /already exists/,
  );
  assert.deepEqual(firstFeature(input, app), [
    "scripts/project/feature.mjs",
    "--name",
    "contacts",
    "--navigation",
    "--persistence",
    "local",
    "--title-es=Contactos",
  ]);
});

test("CRLF input supports Clean and Example composition", (t) => {
  for (const mode of ["clean", "example"]) {
    const root = fixture(t);
    const app = settings({ name: "Class", mode, firebase: mode === "example" });
    for (const f of selectFiles(distribution(), app)) {
      const dest = path.join(root, f);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      if (/\.(md|toml|lock|yml|tsx?|json|kt|kts)$/.test(f))
        fs.writeFileSync(dest, read(projectRoot, f).replace(/\r?\n/g, "\r\n"));
      else fs.copyFileSync(path.join(projectRoot, f), dest);
    }
    configure(root, app);
    assertProductEntries(root);
    const pkg = json(root, "package.json");
    assert.doesNotMatch(
      read(root, ".agents/state/quality.md"),
      /Starter-only checks|Template pushes to main/,
    );
    assert.match(read(root, "README.md"), /Just generated/);
    assert.doesNotMatch(
      read(root, ".agents/skills/use-template/SKILL.md"),
      /npm run project:init/,
    );
    for (const name of [
      "agent:eval",
      "test:visual",
      "catalog:mcp",
      "test:coverage",
      "template:pack",
      "test:device",
      "test:performance",
      "test:api",
      "check:unused",
    ]) {
      assert.ok(!Object.hasOwn(pkg.scripts, name), name);
      assert.ok(
        !read(root, ".agents/commands.md").includes("npm run " + name + "`"),
        name,
      );
    }
    for (const dep of [
      "msw",
      "@vitest/coverage-v8",
      "@storybook/addon-mcp",
      "knip",
      "@vitest/browser",
    ])
      assert.ok(!pkg.devDependencies[dep], dep);
    assert.ok(!exists(root, ".github/renovate.json"));
    assert.ok(!exists(root, ".github/workflows/publish.yml"));
    assert.ok(
      !read(root, ".github/workflows/ci.yml").includes("needs: products"),
    );
    const report = JSON.parse(
      execFileSync(
        process.execPath,
        [
          "scripts/project/context.mjs",
          "--task",
          "Crear un módulo de clientes",
        ],
        { cwd: root, encoding: "utf8" },
      ),
    );
    assert.equal(report.recommendedSkills[0], "create-feature");
    assert.equal(report.features.includes("items"), mode === "example");
    assert.equal(report.project.firebase, app.firebase);
    assert.ok(report.requiredChecks.every((name) => pkg.scripts[name]));

    assert.equal(
      read(root, ".github/workflows/builds.yml").includes(
        "NEXT_PUBLIC_FIREBASE_",
      ),
      app.firebase,
    );
    assert.equal(
      json(root, "scripts/project/versions.json").firebase,
      json(projectRoot, "package.json").dependencies.firebase,
    );
  }
});

test("failed module installation restores a retryable project", (t) => {
  const root = fixture(t);
  const files = [
    "config/capabilities.json",
    "package.json",
    "package-lock.json",
    "src-tauri/Cargo.toml",
    "src-tauri/Cargo.lock",
    "src-tauri/capabilities/default.json",
    "starter/distribution.json",
  ];
  for (const file of files) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.copyFileSync(path.join(projectRoot, file), path.join(root, file));
  }
  const env = {
    ...process.env,
    npm_config_offline: "true",
    npm_config_cache: path.join(root, "empty-cache"),
  };
  const activate = (...flags) =>
    execFileSync(
      process.execPath,
      [
        path.join(projectRoot, "scripts/project/activate.mjs"),
        "module",
        "--name",
        "sqlite",
        ...flags,
      ],
      { cwd: root, env, stdio: "pipe" },
    );
  assert.throws(
    () => activate(),
    (e) => /ENOTCACHED|offline/i.test(e.stderr.toString()),
  );
  for (const file of files)
    assert.equal(read(root, file), read(projectRoot, file), file);
  activate("--dry-run");
});

test("brand shades accept Mantine indices or a complete light/dark pair", () => {
  for (const value of [0, 9, { light: 7, dark: 8 }])
    assert.deepEqual(primaryShadeSchema.parse(value), value);
  for (const value of [-1, 10, 2.5, "8", { light: 7 }, { light: 2, dark: 10 }])
    assert.equal(primaryShadeSchema.safeParse(value).success, false);
});

test("workspace reconstruction keeps historical entries and rejects incomplete tour rewrites", () => {
  const page = "app/(workspace)/page.tsx";
  const historical =
    'import { HomeView } from "@/features/home/components/home-view";\r\n';
  assert.equal(productEntry(page, historical), historical);
  assert.throws(
    () => productEntry(page, historical, true),
    /Unexpected starter entry/,
  );
  assert.throws(
    () => productEntry("app/custom.tsx", historical),
    /Unknown workspace entry/,
  );
  assert.throws(
    () => productEntry(page, 'export default import("@/starter/tour")'),
    /Unexpected starter entry/,
  );
});
