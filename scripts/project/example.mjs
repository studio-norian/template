import { parseArgs } from "node:util";
import { included } from "./modules.mjs";
import { files } from "../validation/common.mjs";
import { validate } from "../validation/i18n.mjs";
import fs from "node:fs";
import { apply, hash, json, encode, read } from "./files.mjs";
const { values } = parseArgs({
  options: { write: { type: "boolean" }, "dry-run": { type: "boolean" } },
});
const file = ".template-sync.json";
const state = json(file);
if (!state.exampleFiles) throw Error("No generated example snapshot");
const errors = validate(".");
if (errors.length) throw Error(errors.join("\n"));
for (const f of [
  ...files(".", "features/items"),
  ...files(".", "app/(workspace)/items"),
])
  if (!(f in state.exampleFiles)) throw Error("Unexpected product file: " + f);
const plan = new Map();
for (const [f, digest] of Object.entries(state.exampleFiles)) {
  if (
    !included(f, "example") &&
    ![
      "features/home/components/home-view.tsx",
      "lib/i18n/locales/en/navigation.json",
      "lib/i18n/locales/es/navigation.json",
    ].includes(f)
  )
    throw Error("Outside example: " + f);
  if (!fs.existsSync(f) || hash(f) !== digest)
    throw Error("Customized or missing example file: " + f);
  plan.set(f, null);
}
plan.set(
  "features/home/components/home-view.tsx",
  read("scripts/project/clean-home.tsx.txt"),
);
for (const lang of ["en", "es"]) {
  const dir = "lib/i18n/locales/" + lang + "/";
  const copy = json(dir + "navigation.json");
  delete copy.nav.items;
  copy.home = {
    title: copy.nav.home,
    description:
      lang === "es"
        ? "Personaliza el idioma y la apariencia de tu espacio."
        : "Choose the language and appearance of your workspace.",
  };
  plan.set(dir + "navigation.json", encode(copy));
}
const views = json("config/views.json");
plan.set("config/views.json", encode(views.filter((v) => v.id !== "items")));
delete state.exampleFiles;
plan.set(file, encode(state));
const { register } = await import("./registry.mjs");
register(plan);
await apply(plan, values.write && !values["dry-run"]);
