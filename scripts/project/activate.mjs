import { restorePush, pushBundle } from "./optional.mjs";
import { notificationPlan } from "./notifications.mjs";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { parseArgs } from "node:util";
import { json, encode, read, apply } from "./files.mjs";
import {
  moduleVersions,
  setModule,
  included,
  sqlitePlan,
  syncModule,
} from "./modules.mjs";
import { capabilities, prerequisites, native } from "./config.mjs";
const { values: v } = parseArgs({
  args: process.argv.slice(3),
  options: {
    target: { type: "string" },
    name: { type: "string" },
    source: { type: "string" },
    "dry-run": { type: "boolean" },
  },
});
const plan = new Map(),
  f = "config/capabilities.json",
  caps = json(f),
  pkg = json("package.json");
const versions = fs.existsSync("starter/distribution.json")
  ? moduleVersions(pkg)
  : json("scripts/project/versions.json");
if (process.argv[2] === "platform") {
  if (!v.target || caps.platforms.includes(v.target))
    throw Error("Choose a new --target");
  caps.platforms.push(v.target);
  capabilities.parse(caps);
  if (native(caps) && !pkg.devDependencies["@tauri-apps/cli"])
    setModule(pkg, "native", versions.cli);
} else if (v.name === "motion") {
  if (pkg.dependencies.motion || !versions.motion)
    throw Error("Motion already installed or version unavailable");
  setModule(pkg, "motion", versions.motion);
} else {
  if (!["sqlite", "firebase", "notifications"].includes(v.name) || caps[v.name])
    throw Error(
      "Select a missing --name sqlite, firebase, notifications or motion",
    );
  caps[v.name] = true;
  capabilities.parse(caps);
  if (v.name === "notifications") {
    restorePush(plan, read);
    if (plan.has(pushBundle)) {
      pkg.scripts["test:notifications"] =
        "node --test push-server/server.test.mjs scripts/tests/notifications.test.mjs";
      const manifest = json("template-sync.json");
      const index = manifest.sync.indexOf("lib/push");
      const missing = ["public/push-worker.js", "push-server"].filter(
        (file) => !manifest.sync.includes(file),
      );
      manifest.sync.splice(
        index < 0 ? manifest.sync.length : index + 1,
        0,
        ...missing,
      );
      plan.set("template-sync.json", encode(manifest));
    }
    notificationPlan(
      pkg,
      versions,
      (file) => plan.get(file) ?? read(file),
      (file, content) => plan.set(file, content),
    );
  } else if (v.name === "sqlite") {
    for (const [file, data] of sqlitePlan(read)) plan.set(file, data);
    setModule(pkg, "sqlite", versions.sqlite);
  } else {
    if (!v.source)
      throw Error("Pass --source <trusted matching starter checkout>");
    const src = (f) => path.resolve(v.source, f);
    const source = json(src("package.json"));
    if (source.dependencies.firebase !== versions.firebase)
      throw Error("Use the matching template version");
    for (const file of json(src("starter/distribution.json")).filter((f) =>
      included(f, "firebase"),
    )) {
      if (fs.existsSync(file)) throw Error("Existing file " + file);
      plan.set(file, fs.readFileSync(src(file)));
    }
    setModule(pkg, "firebase", versions.firebase);
    pkg.overrides = {
      ...pkg.overrides,
      "@firebase/firestore": source.overrides["@firebase/firestore"],
    };
    for (const [k, value] of Object.entries(source.scripts))
      if (k.includes("firebase")) pkg.scripts[k] = value;
    const doc = ".agents/commands.md",
      part = /## Firebase\n[\s\S]*?## Native development/;
    plan.set(
      doc,
      read(doc).replace(part, () => read(src(doc)).match(part)[0]),
    );
    const env = ".env.example";
    plan.set(
      env,
      read(env) +
        "\n" +
        read(src(env)).match(
          /# Permissions come[\s\S]*?(?=# Next.js tooling)/,
        )[0],
    );
    const wf = ".github/workflows/builds.yml",
      lines = read(src(wf))
        .split("\n")
        .filter((l) => /^  NEXT_PUBLIC_FIREBASE_/.test(l))
        .join("\n");
    const workflow = read(wf);
    plan.set(
      wf,
      /^env:$/m.test(workflow)
        ? workflow.replace(/^env:$/m, () => "env:\n" + lines)
        : workflow.replace(/^jobs:$/m, () => "env:\n" + lines + "\njobs:"),
    );
    const provider = "providers/app-providers.tsx",
      text = read(provider);
    if (!text.includes("<LanguageSync />") || text.includes("FirebaseProvider"))
      throw Error("Review provider composition");
    plan.set(
      provider,
      text
        .replace(
          "export function AppProviders",
          'import { FirebaseProvider } from "./firebase-provider";\nexport function AppProviders',
        )
        .replace("<LanguageSync />", "<FirebaseProvider><LanguageSync />")
        .replace(
          "</QueryClientProvider>",
          "</FirebaseProvider></QueryClientProvider>",
        ),
    );
    const manifest = json("template-sync.json");
    syncModule(manifest, "firebase", json(src("template-sync.json")));
    plan.set("template-sync.json", encode(manifest));
    plan.set(
      ".agents/state/firebase.md",
      read(src(".agents/state/firebase.md")),
    );
  }
}
capabilities.parse(caps);
if (!v["dry-run"]) prerequisites(caps);
if (v.name !== "motion" || process.argv[2] === "platform")
  plan.set(f, encode(caps));
plan.set("package.json", encode(pkg));
await apply(plan, !v["dry-run"], {
  tracked: ["package-lock.json", "src-tauri/Cargo.lock"],
  verify() {
    const run = (tool, args) =>
      execFileSync(tool, args, {
        stdio: "inherit",
        shell: process.platform === "win32",
      });
    run("npm", ["install", "--ignore-scripts", "--no-audit", "--no-fund"]);
    if (native(caps) || caps.notifications)
      run("cargo", ["check", "--manifest-path", "src-tauri/Cargo.toml"]);
    run("npm", ["run", "check:all"]);
  },
});
