import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const tiers = ["low", "medium", "high"];
const modelPattern = /^opencode-go\/[a-zA-Z0-9._-]+(?:#[a-zA-Z0-9._-]+)?$/;

export function configureModels(settings, config) {
  if (settings.schemaVersion !== 1)
    throw new Error("Unsupported model settings schema");
  const result = structuredClone(config);
  const profiles = Object.keys(config.agents).filter((name) =>
    name.startsWith("factory-"),
  );
  if (
    Object.keys(settings.agents).length !== profiles.length ||
    Object.keys(settings.agents).some((name) => !profiles.includes(name))
  )
    throw new Error(
      "Model settings must cover exactly the configured factory agents",
    );
  for (const name of profiles) {
    const selection = settings.agents[name];
    if (!selection || !tiers.includes(selection.tier))
      throw new Error(`Invalid cost tier for ${name}: use low, medium or high`);
    for (const tier of tiers) {
      const model = settings.catalog[selection.models?.[tier]]?.model;
      if (!modelPattern.test(model ?? ""))
        throw new Error(`Invalid catalog model for ${name}.${tier}`);
    }
    const override = selection.modelOverride;
    if (
      override !== null &&
      (typeof override !== "string" || !modelPattern.test(override))
    )
      throw new Error(
        `Invalid modelOverride for ${name}: use null or an opencode-go model ID`,
      );
    result.agents[name].model =
      override ?? settings.catalog[selection.models[selection.tier]].model;
  }
  result.commands.factory.model = result.agents["factory-coordinator"].model;
  return result;
}

async function main() {
  const mode = process.argv[2];
  if (!["--write", "--check"].includes(mode) || process.argv.length !== 3)
    throw new Error(
      "Usage: node scripts/configure-factory-models.mjs <--write|--check>",
    );
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const configPath = path.join(root, ".opencode/opencode.json");
  const settings = JSON.parse(
    fs.readFileSync(path.join(root, ".opencode/factory-models.json"), "utf8"),
  );
  const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
  const result = configureModels(settings, config);
  if (mode === "--check" && JSON.stringify(result) !== JSON.stringify(config))
    throw new Error(
      "Factory models are out of sync: run node scripts/configure-factory-models.mjs --write",
    );
  if (mode === "--write") {
    const { format, resolveConfig } = await import("prettier");
    const formatted = await format(JSON.stringify(result), {
      ...(await resolveConfig(configPath)),
      parser: "json",
    });
    fs.writeFileSync(configPath, formatted);
  }
  for (const [name, selection] of Object.entries(settings.agents))
    console.log(
      `${name}: ${selection.tier}${selection.modelOverride ? " (override)" : ""} -> ${result.agents[name].model}`,
    );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await main();
