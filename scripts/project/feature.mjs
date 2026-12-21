import { parseArgs } from "node:util";
import { existsSync, readdirSync } from "node:fs";
import { apply, json, encode, read } from "./files.mjs";
import { register } from "./registry.mjs";
import { validate } from "../validation/i18n.mjs";
const { values: v } = parseArgs({
  options: {
    name: { type: "string" },
    route: { type: "string" },
    "title-es": { type: "string" },
    "title-en": { type: "string" },
    navigation: { type: "boolean" },
    form: { type: "boolean" },
    persistence: { type: "string" },
    "dry-run": { type: "boolean" },
  },
});
const id = v.name,
  route = v.route ?? id;
if (
  ![id, route].every((x) => x && /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(x)) ||
  ["constructor", "prototype", "app", "api", "preferences", "theme"].includes(
    id,
  )
)
  throw Error("Supply --name and optional --route in lowercase kebab-case");
if (v.persistence && v.persistence !== "local")
  throw Error("Supported persistence: local");
const errors = validate(".");
if (errors.length) throw Error(errors.join("\n"));
const views = json("config/views.json");
const base = "features/" + id + "/",
  page = "app/(workspace)/" + route + "/";
if (
  existsSync(base) ||
  existsSync(page) ||
  views.some((x) => x.id === id || x.path === "/" + route)
)
  throw Error("Feature or route already exists");
const plan = new Map();
const add = (f, data) => {
  if (existsSync(f)) throw Error("Refusing to overwrite " + f);
  plan.set(f, data);
};
const title = id
  .split("-")
  .map((x) => x[0].toUpperCase() + x.slice(1))
  .join(" ");
const form = v.form || !!v.persistence;
const render = (f) =>
  read("scripts/project/" + f + ".txt").replaceAll("__id__", id);
const langs = readdirSync("lib/i18n/locales", { withFileTypes: true }).filter(
  (e) => e.isDirectory(),
);
for (const { name } of langs) {
  const es = name === "es";
  const messages = {
    title: v["title-" + name]?.trim() || title,
    ...(form
      ? {
          field: es ? "Nombre" : "Name",
          invalid: es ? "Escribe un nombre válido." : "Enter a valid name.",
          loadFailed: es
            ? "No se pudieron leer los registros."
            : "Could not load records.",
          failed: es
            ? "No se pudo guardar. Vuelve a intentarlo."
            : "Could not save. Try again.",
          empty: es ? "Aún no hay registros." : "No records yet.",
        }
      : {}),
  };
  add(
    "lib/i18n/locales/" + name + "/" + id + ".json",
    encode({ [id]: messages }),
  );
}
views.push({
  id,
  path: "/" + route,
  titleKey: id + ".title",
  journey: id,
  test: title,
  ...(v.navigation ? { icon: "List", labelKey: id + ".title" } : {}),
});
plan.set("config/views.json", encode(views));
add(
  page + "page.tsx",
  `import {messages} from "@/config/languages"
import {FeaturePage} from "@/features/${id}/public"
export const metadata={title:messages["${id}"].title}
export default function Page(){return <FeaturePage/>}`,
);
add(base + "public.ts", 'export {FeaturePage} from "./components/page"');
const header = `"use client"
import {PageHeader} from "@/components/shared/page-header"
import {PageContainer} from "@/components/shared/patterns"
import {useTranslation} from "react-i18next"`;
add(
  base + "components/page.tsx",
  header +
    "\n" +
    (form
      ? render("form")
      : `export function FeaturePage(){const {t}=useTranslation();return <PageContainer reading><PageHeader title={t("${id}.title")}/></PageContainer>}`),
);
if (form) {
  add(
    base + "components/record.module.css",
    ".value{overflow-wrap:anywhere} .stack{gap:var(--space-control)}",
  );
  add(
    base + "data/records.ts",
    render("records").replace("__local__", String(!!v.persistence)),
  );
  add(base + "data/testing/records.test.ts", render("records-test"));
}
add(
  "testing/e2e/" + id + ".spec.ts",
  `import {resources} from "../../config/languages"
import {test,expect,expectNoSeriousA11yViolations,expectNoHorizontalOverflow} from "./fixtures"
test("${title}: ${form ? "saves a record" : "opens by direct link"}",async({page})=>{
const copy=resources.en.common["${id}"]
await page.goto("/${route}")
await expect(page.getByRole("heading",{name:copy.title,exact:true})).toBeVisible()
${
  form
    ? `const field=page.getByRole("textbox",{name:copy.field,exact:true})
await expect(page.getByRole("button",{name:resources.en.common.common.save,exact:true})).toBeEnabled()
await field.fill("   ")
await field.press("Enter")
await expect(page.getByText(copy.invalid,{exact:true})).toBeVisible()
const sample="Ñ".repeat(115)
await page.setViewportSize({width:390,height:844})
await field.fill(sample)
await field.press("Enter")
await expect(page.getByText(sample,{exact:true})).toBeVisible()
${v.persistence ? "await page.reload();await expect(page.getByText(sample,{exact:true})).toBeVisible()" : ""}`
    : ""
}
await expectNoHorizontalOverflow(page)
await expectNoSeriousA11yViolations(page)
})`,
);
register(plan);
await apply(plan, !v["dry-run"], { verify: validate });
