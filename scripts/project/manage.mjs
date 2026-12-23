import { execFileSync } from "node:child_process";
import { parseArgs } from "node:util";
import { checkPush } from "./push-doctor.mjs";
import { nativePlan } from "./native-plan.mjs";
import {
  identity,
  capabilities,
  prerequisites,
  paletteNames,
  validatePalette,
} from "./config.mjs";
import { json, encode, apply, read } from "./files.mjs";
import { capabilities as checkModules } from "../../.agents/scripts/skill-contract.mjs";
import { validate as locales } from "../validation/i18n.mjs";
import { brandThemeSchema, designSchema } from "../../styles/profile-ids.mjs";
import { validate } from "../validation/tauri-config.mjs";
import { existsSync, readdirSync } from "node:fs";
const [action, ...args] = process.argv.slice(2);
const { values: v } = parseArgs({
  args,
  options: {
    target: { type: "string" },
    ...(action === "version" ? { bump: { type: "string" } } : {}),
    ...(action === "configure"
      ? {
          profile: { type: "string" },
          palette: { type: "string" },
          "list-palettes": { type: "boolean" },
          accent: { type: "string" },
          scheme: { type: "string" },
        }
      : {}),
    name: { type: "string" },
    identifier: { type: "string" },
    set: { type: "string" },
    "dry-run": { type: "boolean" },
  },
});
const app = json("config/app.json");
const caps = capabilities.parse(json("config/capabilities.json"));
if (v["list-palettes"]) console.log(paletteNames().join("\n"));
else if (action === "info")
  console.log({
    app,
    productVersion: app.version,
    templateVersion: existsSync(".template-sync.json")
      ? json(".template-sync.json").version
      : existsSync("starter/release.mjs")
        ? (execFileSync("git", ["tag", "--points-at", "HEAD"], {
            encoding: "utf8",
          })
            .split("\n")
            .find((tag) => /^v\d+\.\d+\.\d+-template$/.test(tag)) ?? null)
        : null,
    caps,
    validation:
      caps.platforms.length === 1 && caps.platforms[0] === "web"
        ? "quick"
        : "full",
    commands: [
      "npm run dev",
      "npm run check:quick",
      "npm run check",
      "npm run project:configure",
      "npm run doctor",
      "npm run feature:add",
      "npm run module:add",
      "npm run template:update",
    ],
    palette: json("config/brand.json").palette ?? "default",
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
  const changes = new Map();
  if (action === "configure") {
    if (
      ![v.name, v.identifier, v.profile, v.accent, v.palette, v.scheme].some(
        (x) => x !== undefined,
      )
    )
      throw Error(
        "Choose --name, --identifier, --profile, --palette, --accent or --scheme",
      );
    if (v.profile !== undefined || v.scheme !== undefined) {
      const design = json("config/design.json");
      if (v.profile !== undefined) design.profile = v.profile;
      if (v.scheme !== undefined) design.appearance = v.scheme;
      changes.set("config/design.json", encode(designSchema.parse(design)));
    }
    if (
      v.palette !== undefined ||
      v.accent !== undefined ||
      v.scheme !== undefined
    ) {
      const brand = json("config/brand.json");
      if (v.palette !== undefined) brand.palette = validatePalette(v.palette);
      if (v.scheme !== undefined) brand.scheme = v.scheme;
      if (v.accent !== undefined) {
        const { DEFAULT_THEME } = await import("@mantine/core");
        if (
          !Object.hasOwn(DEFAULT_THEME.colors, v.accent) &&
          !Object.hasOwn(brand.theme.colors ?? {}, v.accent)
        )
          throw Error(
            "Choose a Mantine family or define ten shades in config/brand.json first",
          );
        brand.theme.primaryColor = v.accent;
      }
      brandThemeSchema.parse(brand.theme);
      changes.set("config/brand.json", encode(brand));
    }
  }
  if (
    action !== "configure" ||
    v.name !== undefined ||
    v.identifier !== undefined
  ) {
    if (action === "rename" || action === "configure") {
      if (!v.name && !v.identifier)
        throw Error("Supply --name or --identifier");
      app.name = v.name ?? app.name;
      app.identifier = v.identifier ?? app.identifier;
    } else if (action === "version") {
      if ((v.set === undefined) === (v.bump === undefined))
        throw Error("Choose exactly one of --set or --bump");
      if (v.bump !== undefined) {
        const index = ["major", "minor", "patch"].indexOf(v.bump);
        if (index < 0) throw Error("Choose major, minor or patch");
        app.version = identity
          .parse(app)
          .version.split(".")
          .map((n, i) =>
            i < index ? n : i === index ? String(BigInt(n) + 1n) : "0",
          )
          .join(".");
      } else app.version = v.set;
      console.log("Product version", app.version);
    } else if (action !== "sync-config") throw Error("Unknown action");
    identity.parse(app);
    for (const [file, data] of nativePlan(".", app)) changes.set(file, data);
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
  }
  await apply(changes, !v["dry-run"], { verify: validate });
}
