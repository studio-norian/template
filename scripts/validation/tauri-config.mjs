import { exists, files, json, read } from "./common.mjs";
import { readdirSync } from "node:fs";
import path from "node:path";

import {
  identity,
  capabilities,
  packageIdentifier,
} from "../project/config.mjs";
export function validate(root) {
  const errors = [];
  if (!exists(root, "src-tauri/tauri.conf.json"))
    return ["Missing native sources. Every product needs src-tauri."];
  const config = json(root, "src-tauri/tauri.conf.json");
  const pkg = json(root, "package.json");
  const cargo = read(root, "src-tauri/Cargo.toml");
  const packageSection =
    cargo
      .split(/(?=^\[)/m)
      .find((section) => section.startsWith("[package]")) ?? "";
  const rustVersion = packageSection.match(/^version\s*=\s*"([^"]+)"/m)?.[1];
  const expect = (condition, file, message) => {
    if (!condition) errors.push(`${file}: ${message}`);
  };
  expect(
    config.version === pkg.version && rustVersion === pkg.version,
    "src-tauri/tauri.conf.json",
    "align application version with package.json and Cargo.toml",
  );
  expect(
    /^2\./.test(pkg.dependencies?.["@tauri-apps/api"] ?? "") &&
      /^tauri\s*=\s*\{[^\n]*version\s*=\s*"=?2\./m.test(cargo),
    "src-tauri/Cargo.toml",
    "keep JavaScript and Rust Tauri on major 2 (minor versions may differ)",
  );
  expect(
    config.build?.frontendDist === "../out",
    "src-tauri/tauri.conf.json",
    'frontendDist must consume the Next.js export at "../out"',
  );
  for (const hook of ["beforeDevCommand", "beforeBuildCommand"]) {
    const name = config.build?.[hook]?.match(/^npm run ([\w:-]+)$/)?.[1];
    expect(
      name && pkg.scripts[name],
      "src-tauri/tauri.conf.json",
      `${hook} must reference an existing npm script`,
    );
  }
  const overlays = readdirSync(path.join(root, "src-tauri"))
    .filter((file) => /^tauri(?:\.[^.]+)?\.conf\.json$/.test(file))
    .map((file) => `src-tauri/${file}`);
  for (const file of overlays) {
    const overlay = json(root, file);
    for (const key of ["identifier", "version", "productName"]) {
      if (overlay[key] !== undefined)
        expect(
          overlay[key] === config[key],
          file,
          `${key} must match the base app identity`,
        );
    }
    for (const icon of overlay.bundle?.icon ?? [])
      expect(
        exists(root, `src-tauri/${icon}`),
        file,
        `missing icon ${icon}; restore it or update bundle.icon`,
      );
  }
  if (exists(root, "config/app.json")) {
    const app = json(root, "config/app.json");
    expect(
      identity.safeParse(app).success,
      "config/app.json",
      "invalid product identity",
    );
    expect(
      exists(root, "config/capabilities.json") &&
        capabilities.safeParse(json(root, "config/capabilities.json")).success,
      "config/capabilities.json",
      "invalid platform or module selection",
    );
    expect(
      /^2\./.test(pkg.devDependencies?.["@tauri-apps/cli"] ?? ""),
      "package.json",
      "keep the Tauri 2 CLI installed for every profile",
    );
    for (const script of [
      "web:build",
      "desktop:build",
      "android:build",
      "ios:build",
    ])
      expect(
        Boolean(pkg.scripts?.[script]),
        "package.json",
        "missing build command " + script,
      );
    expect(
      app?.name === config.productName &&
        app.identifier === config.identifier &&
        app.version === pkg.version &&
        app.slug === pkg.name,
      "config/app.json",
      "align name, slug, identifier and version with package.json and Tauri",
    );
  }
  if (!packageIdentifier.safeParse(config.identifier).success)
    errors.push(
      "src-tauri/tauri.conf.json: invalid Android package identifier",
    );
  else {
    const activity = `src-tauri/gen/android/app/src/main/java/${config.identifier.replaceAll(".", "/")}/MainActivity.kt`;
    expect(
      exists(root, activity) &&
        read(root, activity).match(/^package ([\w.]+)/m)?.[1] ===
          config.identifier,
      activity,
      "restore MainActivity and align its Kotlin package",
    );
  }
  const strings = "src-tauri/gen/android/app/src/main/res/values/strings.xml";
  for (const key of ["app_name", "main_activity_title"]) {
    const value =
      exists(root, strings) &&
      read(root, strings).match(
        new RegExp(`<string name="${key}">"?([^"<]+)"?</string>`),
      )?.[1];
    expect(
      value === config.productName,
      strings,
      `align ${key} with productName`,
    );
  }
  const androidFile = "src-tauri/gen/android/app/build.gradle.kts";
  const android = read(root, androidFile);
  for (const field of ["namespace", "applicationId"])
    expect(
      android.match(new RegExp(`\\b${field}\\s*=\\s*"([^"]+)"`))?.[1] ===
        config.identifier,
      androidFile,
      `${field} must match the base identifier (suffix checked separately)`,
    );
  expect(
    android.match(/applicationIdSuffix\s*=\s*"([^"]+)"/)?.[1] ===
      config.bundle.android.debugApplicationIdSuffix,
    androidFile,
    "align debug applicationIdSuffix with bundle.android.debugApplicationIdSuffix",
  );
  expect(
    Number(android.match(/\bminSdk\s*=\s*(\d+)/)?.[1]) ===
      config.bundle.android.minSdkVersion,
    androidFile,
    "align minSdk with bundle.android.minSdkVersion",
  );
  expect(
    android.includes('getProperty("tauri.android.versionName"') &&
      android.includes('getProperty("tauri.android.versionCode"'),
    androidFile,
    "read versionName/versionCode from Tauri-generated properties; do not hardcode build versions",
  );
  const projectFile = "src-tauri/gen/apple/project.yml";
  const project = read(root, projectFile);
  const scalar = (key) =>
    project
      .match(new RegExp(`^\\s*${key}:\\s*["']?([^\\n"']+)["']?\\s*$`, "m"))?.[1]
      ?.trim();
  expect(
    scalar("PRODUCT_BUNDLE_IDENTIFIER") === config.identifier &&
      scalar("bundleIdPrefix") === config.identifier,
    projectFile,
    "align bundle identity with tauri.conf.json",
  );
  expect(
    scalar("PRODUCT_NAME") === config.productName,
    projectFile,
    "align PRODUCT_NAME with productName",
  );
  expect(
    scalar("iOS") === config.bundle.iOS.minimumSystemVersion,
    projectFile,
    "align iOS deployment target with bundle.iOS.minimumSystemVersion",
  );
  for (const key of ["CFBundleShortVersionString", "CFBundleVersion"]) {
    expect(
      scalar(key) === config.version,
      projectFile,
      `align ${key} with application version`,
    );
    const plistFile = "src-tauri/gen/apple/app_iOS/Info.plist";
    expect(
      read(root, plistFile).match(
        new RegExp(`<key>${key}</key>\\s*<string>([^<]+)</string>`),
      )?.[1] === config.version,
      plistFile,
      `align ${key} with application version`,
    );
  }
  const xcodeFile = "src-tauri/gen/apple/app.xcodeproj/project.pbxproj";
  const xcode = read(root, xcodeFile);
  for (const [key, expected] of [
    ["PRODUCT_BUNDLE_IDENTIFIER", config.identifier],
    ["IPHONEOS_DEPLOYMENT_TARGET", config.bundle.iOS.minimumSystemVersion],
  ]) {
    const values = [
      ...xcode.matchAll(new RegExp(`\\b${key} = "?([^;"\\n]+)"?;`, "g")),
    ].map((m) => m[1]);
    expect(
      values.length > 0 && values.every((v) => v === expected),
      xcodeFile,
      `regenerate/synchronize ${key} with project.yml`,
    );
  }
  const labels = new Set(
    (config.app.windows ?? []).map((w) => w.label ?? "main"),
  );
  const identifiers = new Set();
  for (const file of files(root, "src-tauri/capabilities").filter((f) =>
    f.endsWith(".json"),
  )) {
    const capability = json(root, file);
    expect(
      capability.identifier && !identifiers.has(capability.identifier),
      file,
      "capability identifier must be nonempty and unique",
    );
    identifiers.add(capability.identifier);
    for (const label of capability.windows ?? [])
      if (!/[?*]/.test(label))
        expect(
          labels.has(label),
          file,
          `unknown static window ${label}; declare it or document dynamic-window validation before adoption`,
        );
    for (const permission of capability.permissions ?? []) {
      const name =
        typeof permission === "string" ? permission : permission.identifier;
      const prefix = name?.split(":")[0];
      if (name?.includes(":") && prefix !== "core")
        expect(
          cargo.includes(`tauri-plugin-${prefix}`),
          file,
          `permission ${name} has no declared Rust plugin`,
        );
    }
  }
  return errors;
}
