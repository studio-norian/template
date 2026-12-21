import { enableFeature, setModule } from "./modules.mjs";
import { encode } from "./files.mjs";
export const notificationPermissions = [
  "notify",
  "is-permission-granted",
  "request-permission",
  "register-for-push-notifications",
  "unregister-for-push-notifications",
  "register-listener",
  "remove-listener",
  "set-click-listener-active",
].map((name) => "notifications:allow-" + name);

export function notificationPlan(pkg, versions, read, write) {
  const cargo = "src-tauri/Cargo.toml",
    acl = "src-tauri/capabilities/default.json",
    sdk = "lib/push/firebase.ts";
  if (!read(sdk).includes("// Push adapter disabled"))
    throw Error("Review the existing push adapter before replacing it");
  const capability = JSON.parse(read(acl));
  if (
    capability.permissions.some((p) =>
      String(p.identifier ?? p).startsWith("notifications:"),
    )
  )
    throw Error("Review existing notification permissions");
  capability.permissions.push(...notificationPermissions);
  if (!pkg.dependencies.firebase) setModule(pkg, "firebase", versions.firebase);
  if (versions.firestore)
    pkg.overrides = {
      ...pkg.overrides,
      "@firebase/firestore": versions.firestore,
    };
  write(cargo, enableFeature(read(cargo), "notifications"));
  write(acl, encode(capability));
  write(sdk, read("scripts/project/push-firebase.ts.txt"));
  const ios = "src-tauri/gen/apple/app_iOS/app_iOS.entitlements";
  const plist = read(ios);
  if (!plist.includes("<key>aps-environment</key>")) {
    const entry = "<key>aps-environment</key>\n<string>development</string>";
    const next = plist.replace(
      /<dict\s*\/>|<dict>/,
      (tag) => "<dict>\n" + entry + (tag.includes("/") ? "\n</dict>" : ""),
    );
    if (next === plist) throw Error("Review custom iOS entitlements");
    write(ios, next);
  }
  const mac = "src-tauri/tauri.macos.conf.json";
  const config = JSON.parse(read(mac));
  if (config.bundle.macOS.entitlements)
    throw Error("Review existing macOS entitlements");
  config.bundle.macOS.entitlements = "Push.entitlements";
  write(mac, encode(config));
}
