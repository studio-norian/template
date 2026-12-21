import { productName, packageIdentifier } from "./project/config.mjs";
import { apply } from "./project/files.mjs";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

export function identityPlan(root, name, identifier) {
  productName.parse(name);
  packageIdentifier.parse(identifier);
  const read = (file) =>
    readFileSync(path.join(root, file), "utf8").replaceAll("\r\n", "\n");
  const config = JSON.parse(read("src-tauri/tauri.conf.json"));
  const oldIdentifier = config.identifier;
  const oldName = config.productName;
  const changes = new Map();
  if (existsSync(path.join(root, "config/app.json"))) {
    const product = JSON.parse(read("config/app.json"));
    changes.set(
      "config/app.json",
      JSON.stringify({ ...product, name, identifier }, null, 2) + "\n",
    );
  }
  config.identifier = identifier;
  config.productName = name;
  for (const window of config.app.windows)
    if (window.title === oldName) window.title = name;
  changes.set(
    "src-tauri/tauri.conf.json",
    JSON.stringify(config, null, 2) + "\n",
  );
  const replace = (file, pattern, replacement) => {
    const content = changes.get(file) ?? read(file);
    if (!pattern.test(content))
      throw new Error(
        `Expected identity field missing in ${file}; inspect custom scaffolding first.`,
      );
    changes.set(file, content.replace(pattern, replacement));
  };
  replace(
    "src-tauri/gen/android/app/build.gradle.kts",
    /\bnamespace = "[^"]+"/,
    `namespace = "${identifier}"`,
  );
  replace(
    "src-tauri/gen/android/app/build.gradle.kts",
    /\bapplicationId = "[^"]+"/,
    `applicationId = "${identifier}"`,
  );
  const base = "src-tauri/gen/android/app/src/main/java/";
  const from = `${base}${oldIdentifier.replaceAll(".", "/")}/MainActivity.kt`;
  const to = `${base}${identifier.replaceAll(".", "/")}/MainActivity.kt`;
  if (from !== to && existsSync(path.join(root, to)))
    throw new Error(`Destination already exists: ${to}`);
  replace(from, /^package [\w.]+/m, `package ${identifier}`);
  replace(
    "src-tauri/gen/android/app/src/main/res/values/strings.xml",
    /(<string name="(?:app_name|main_activity_title)">)[^<]*(<\/string>)/g,
    `$1"${name}"$2`,
  );
  replace(
    "src-tauri/gen/apple/project.yml",
    /^(\s*(?:bundleIdPrefix|PRODUCT_BUNDLE_IDENTIFIER):).*$/gm,
    `$1 ${identifier}`,
  );
  replace(
    "src-tauri/gen/apple/project.yml",
    /^(\s*PRODUCT_NAME:).*$/gm,
    `$1 "${name}"`,
  );
  replace(
    "src-tauri/gen/apple/app.xcodeproj/project.pbxproj",
    /\bPRODUCT_BUNDLE_IDENTIFIER = [^;]+;/g,
    `PRODUCT_BUNDLE_IDENTIFIER = ${identifier};`,
  );
  replace(
    "src-tauri/gen/apple/app.xcodeproj/project.pbxproj",
    /\bPRODUCT_NAME = [^;]+;/g,
    `PRODUCT_NAME = "${name}";`,
  );
  return { changes, from, to };
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    const { values } = parseArgs({
      options: {
        name: { type: "string" },
        identifier: { type: "string" },
        write: { type: "boolean", default: false },
      },
    });
    const root = fileURLToPath(new URL("../", import.meta.url));
    const plan = identityPlan(root, values.name ?? "", values.identifier ?? "");
    if (plan.from !== plan.to) {
      plan.changes.set(plan.to, plan.changes.get(plan.from));
      plan.changes.set(plan.from, null);
    }
    process.chdir(root);
    await apply(plan.changes, values.write);
    console.log(
      "Identity updated in the plan. Update icons and store metadata separately; run check:tauri-config.",
    );
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
