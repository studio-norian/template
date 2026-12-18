import { parseArgs } from "node:util";
import { identityPlan } from "../native-identity.mjs";
import { identity, capabilities, prerequisites } from "./config.mjs";
import { json, read, encode, apply } from "./files.mjs";
import { validate } from "../validation/tauri-config.mjs";
import { existsSync, readdirSync } from "node:fs";
const [action, ...args] = process.argv.slice(2);
const { values: v } = parseArgs({
  args,
  options: {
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
    design: json("config/design.json"),
    origin: existsSync(".template-sync.json")
      ? json(".template-sync.json").version
      : "starter",
  });
else if (action === "doctor") {
  identity.parse(app);
  prerequisites(caps);
  const errors = validate(process.cwd());
  if (errors.length) throw Error(errors.join("\n"));
  console.log(
    "Toolchain, capabilities and identity OK. Host SDKs and signing require separate verification.",
  );
} else {
  if (action === "rename") {
    if (!v.name && !v.identifier) throw Error("Supply --name or --identifier");
    app.name = v.name ?? app.name;
    app.identifier = v.identifier ?? app.identifier;
  } else if (action === "version") app.version = v.set;
  else if (action !== "sync-config") throw Error("Unknown action");
  identity.parse(app);
  const { changes, from, to } = identityPlan(".", app.name, app.identifier);
  if (from !== to) {
    changes.set(to, changes.get(from));
    changes.set(from, null);
  }
  changes.set("config/app.json", encode(app));
  const pkg = json("package.json"),
    lock = json("package-lock.json");
  for (const data of [pkg, lock, lock.packages[""]])
    Object.assign(data, { version: app.version, name: app.slug });
  changes.set("package.json", encode(pkg));
  changes.set("package-lock.json", Buffer.from(encode(lock)));
  const conf = "src-tauri/tauri.conf.json";
  changes.set(
    conf,
    encode({ ...JSON.parse(changes.get(conf)), version: app.version }),
  );
  for (const [f, re] of [
    ["src-tauri/Cargo.toml", /^(version = ")[^"]+/m],
    ["src-tauri/Cargo.lock", /(name = "app"\nversion = ")[^"]+/],
    ...["project.yml", "app_iOS/Info.plist"].map((p) => [
      "src-tauri/gen/apple/" + p,
      /(CFBundle(?:ShortVersionString|Version)(?:<\/key>\s*<string>|:\s*"?))[0-9.]+/g,
    ]),
  ]) {
    const old = changes.get(f) ?? read(f);
    if (!old.match(re)) throw Error("Missing version in " + f);
    changes.set(
      f,
      Buffer.from(old.replace(re, (_, prefix) => prefix + app.version)),
    );
  }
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
  await apply(changes, !v["dry-run"]);
}
