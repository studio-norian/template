import { projectRoot, report } from "./validation/common.mjs";

const validators = {
  commands: () => import("./validation/commands.mjs"),
  i18n: () => import("./validation/i18n.mjs"),
  architecture: () => import("./validation/architecture.mjs"),
  "tauri-config": () => import("./validation/tauri-config.mjs"),
  "validation-policy": () => import("./validation/policy.mjs"),
  "tracked-files": () => import("./validation/tracked-files.mjs"),
};
const name = process.argv[2];
try {
  if (process.argv.length !== 3 || !Object.hasOwn(validators, name))
    throw new Error(
      `Choose one validator: ${Object.keys(validators).join(", ")}`,
    );
  const { validate } = await validators[name]();
  process.exitCode = report(name, await validate(projectRoot));
} catch (error) {
  console.error(`${name ?? "validation"}: ${error.message}`);
  process.exitCode = 1;
}
