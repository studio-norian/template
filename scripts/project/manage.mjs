import { execFileSync } from "node:child_process";
import { parseArgs } from "node:util";
import { checkPush } from "./push-doctor.mjs";
import { nativePlan } from "./native-plan.mjs";
import { identity, capabilities, prerequisites } from "./config.mjs";
import { json, encode, apply, read } from "./files.mjs";
import { capabilities as checkModules } from "../../.agents/scripts/skill-contract.mjs";
import { validate as locales } from "../validation/i18n.mjs";
import { designSchema } from "../../styles/profile-ids.mjs";
import { validate } from "../validation/tauri-config.mjs";
import { existsSync, readdirSync } from "node:fs";
const [action, ...args] = process.argv.slice(2);
const { values: v } = parseArgs({
  args,
  options: {
    target: { type: "string" },
    name: { type: "string" },
    identifier: { type: "string" },
    set: { type: "string" },
    "dry-run": { type: "boolean" },
  },
});
const app = json("config/app.json");
const caps = capabilities.parse(json("config/capabilities.json"));
if (action === "info")
  console.log({
    app,
    caps,
    validation:
      caps.platforms.length === 1 && caps.platforms[0] === "web"
        ? "quick"
        : "full",
    commands: [
      "npm run dev",
      "npm run build",
      "npm run check",
      "npm test",
      "npm run doctor",
      "npm run feature:add",
      "npm run module:add",
      "npm run template:update",
    ],
    design: json("config/design.json"),
    origin: existsSync(".template-sync.json")
      ? json(".template-sync.json").version
      : "starter",
  });
else if (action === "doctor") {
  const errors = [];
  const check = (label, run) => {
    try {
      const issues = run() ?? [];
      if (issues.length) throw Error(issues.join("\n"));
      console.log("OK", label);
    } catch (error) {
      errors.push(label + " — " + error.message);
    }
  };
  check("Prerequisites", () => prerequisites(caps));
  check("Identity and targets", () => validate(process.cwd()));
  check("Modules", () =>
    checkModules(caps, json("package.json"), existsSync, read),
  );
  if (caps.notifications)
    check("Push notifications", () => checkPush(v.target, app.identifier));
  check("Views and translations", () => locales(process.cwd()));
  check("Design", () => {
    designSchema.parse(json("config/design.json"));
  });
  const execute = (...args) => {
    execFileSync(process.execPath, args, { stdio: "inherit" });
  };
  check("Brand", () => execute("scripts/project/brand.mjs", "check"));
  if (v.target)
    check("Native SDK", () =>
      execute("scripts/native.mjs", "doctor", v.target),
    );
  check("Dependency lock", () => {
    const pkg = json("package.json"),
      lock = json("package-lock.json").packages[""];
    for (const section of ["dependencies", "devDependencies"]) {
      const keys = new Set([
        ...Object.keys(pkg[section]),
        ...Object.keys(lock[section] ?? {}),
      ]);
      for (const key of keys)
        if (pkg[section][key] !== lock[section]?.[key])
          return ["Refresh package-lock.json for " + key];
    }
  });
  if (
    typeof app?.identifier === "string" &&
    app.identifier.startsWith("com.example.")
  )
    console.log(
      "Before release replace the example identifier with project:rename.",
    );
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exitCode = 1;
  } else
    console.log(
      v.target
        ? "Project and " +
            v.target +
            " prerequisites OK. Signing and runtime checks remain separate."
        : "Toolchain, capabilities and identity OK. Host SDKs and signing require separate verification.",
    );
} else {
  if (action === "rename") {
    if (!v.name && !v.identifier) throw Error("Supply --name or --identifier");
    app.name = v.name ?? app.name;
    app.identifier = v.identifier ?? app.identifier;
  } else if (action === "version") app.version = v.set;
  else if (action !== "sync-config") throw Error("Unknown action");
  identity.parse(app);
  const changes = nativePlan(".", app);
  changes.set("config/app.json", encode(app));
  const pkg = json("package.json"),
    lock = json("package-lock.json");
  for (const data of [pkg, lock, lock.packages[""]])
    Object.assign(data, { version: app.version, name: app.slug });
  changes.set("package.json", encode(pkg));
  changes.set("package-lock.json", Buffer.from(encode(lock)));
  for (const lang of readdirSync("lib/i18n/locales")) {
    if (!existsSync("lib/i18n/locales/" + lang + "/common.json")) continue;
    const f = "lib/i18n/locales/" + lang + "/common.json",
      data = json(f);
    if (!data.app) continue;
    Object.assign(data.app, {
      name: app.name,
      shortName: app.name,
      stackLabel: app.slug,
    });
    changes.set(f, encode(data));
  }
  await apply(changes, !v["dry-run"], { verify: validate });
}
