import { identityPlan } from "../native-identity.mjs";
import { read, encode } from "./files.mjs";
import path from "node:path";
export function nativePlan(root, app) {
  const { changes, from, to } = identityPlan(root, app.name, app.identifier);
  if (from !== to) {
    changes.set(to, changes.get(from));
    changes.set(from, null);
  }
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
    const old = changes.get(f) ?? read(path.join(root, f));
    if (!old.match(re)) throw Error("Missing version in " + f);
    changes.set(
      f,
      Buffer.from(old.replace(re, (_, prefix) => prefix + app.version)),
    );
  }

  changes.delete("config/app.json");
  return changes;
}
