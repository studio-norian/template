import { z } from "zod";
import { files, read, exists } from "../validation/common.mjs";
import { parse, ts } from "../validation/source.mjs";
const id = z.string().regex(/^[a-z][a-z0-9-]*$/);
const schema = z
  .array(
    z.object({
      id,
      path: z.string().regex(/^\/(?:[a-z0-9-]+\/?)*$/),
      titleKey: z.string(),
      labelKey: z.string().optional(),
      icon: z
        .string()
        .regex(/^[A-Z]\w*$/)
        .optional(),
      journey: id.optional(),
      test: z.string().min(1).optional(),
      audit: z.union([z.literal(false), z.literal("example")]).optional(),
      route: z.string().optional(),
    }),
  )
  .nonempty();
const base = "lib/i18n/locales/";
export function register(
  plan,
  root = process.cwd(),
  sourceFiles = files(root, base.slice(0, -1)),
) {
  const content = (f) => (plan.has(f) ? plan.get(f) : read(root, f));
  const views = schema.parse(JSON.parse(content("config/views.json")));
  const nav = views.filter((v) => v.icon);
  if (views.some((v) => Boolean(v.icon) !== Boolean(v.labelKey)))
    throw Error("Navigation needs both icon and labelKey");
  if (!nav.length)
    throw Error("Register at least one navigable view for the workspace shell");
  for (const key of ["id", "path", "test"]) {
    const values = views
      .map((v) => v[key])
      .filter((value) => value !== undefined);
    if (new Set(values).size !== values.length)
      throw Error("Duplicate view " + key);
  }
  const icons = [...new Set(nav.map((v) => v.icon))];
  const q = JSON.stringify;
  plan.set(
    "config/navigation.ts",
    [
      'import type { MessageKey } from "./languages";',
      "import { " +
        icons.join(",") +
        ', type LucideIcon } from "lucide-react";',
      "export const routes=" +
        q(Object.fromEntries(views.map((v) => [v.id, v.path]))).replace(
          /"([a-z][a-z0-9]*)":/g,
          "$1:",
        ) +
        " as const;",
      "export const navigation=[" +
        nav
          .map(
            (v) =>
              "{href:routes[" +
              q(v.id) +
              "],labelKey:" +
              q(v.labelKey) +
              ",icon:" +
              v.icon +
              "}",
          )
          .join(",") +
        "] as const satisfies readonly {href:string;labelKey:MessageKey;icon:LucideIcon}[];",
    ].join("\n"),
  );
  const all = [...new Set([...sourceFiles, ...plan.keys()])]
    .filter(
      (f) => f.startsWith(base) && f.endsWith(".json") && plan.get(f) !== null,
    )
    .sort();
  for (const lang of new Set(all.map((f) => f.split("/")[3]))) {
    const dir = base + lang + "/";
    const groups = all.filter((f) => f.startsWith(dir));
    const keys = new Set();
    for (const file of groups)
      for (const key of Object.keys(JSON.parse(content(file)))) {
        if (keys.has(key))
          throw Error(file + ": overlapping translation group " + key);
        keys.add(key);
      }
    plan.set(
      dir + "index.ts",
      groups
        .map(
          (f, i) =>
            "import group" + i + " from " + q("./" + f.slice(dir.length)) + ";",
        )
        .join("\n") +
        "\nconst content={" +
        groups.map((_, i) => "...group" + i).join(",") +
        "};\nexport default content;",
    );
  }
  return views;
}
// Compare generated syntax independently of formatting, without executing product code.
function syntax(source) {
  const scanner = ts.createScanner(
    ts.ScriptTarget.Latest,
    true,
    ts.LanguageVariant.Standard,
    source,
  );
  const tokens = [];
  for (
    let kind = scanner.scan();
    kind !== ts.SyntaxKind.EndOfFileToken;
    kind = scanner.scan()
  )
    tokens.push(scanner.getTokenText());
  return tokens.join(" ").replace(/ [,;] (?=[}\]])/g, " ");
}
export function checkRegistry(root, keys) {
  const errors = [],
    plan = new Map();
  try {
    const views = register(plan, root);
    for (const [f, data] of plan)
      if (!exists(root, f) || syntax(read(root, f)) !== syntax(data))
        errors.push(f + ": stale registration. Run npm run i18n:generate");
    const routes = new Set();
    for (const v of views) {
      for (const key of [v.titleKey, ...(v.icon ? [v.labelKey] : [])])
        if (!keys.has(key)) errors.push(v.id + ": missing translation " + key);
      if (Boolean(v.journey) !== Boolean(v.test)) {
        errors.push(v.id + ": provide both journey and test or neither");
      } else if (v.journey) {
        const file = "testing/e2e/" + v.journey + ".spec.ts";
        const journeys = exists(root, file)
          ? parse(root, file).statements.filter(
              (s) =>
                ts.isExpressionStatement(s) &&
                ts.isCallExpression(s.expression) &&
                s.expression.expression.getText() === "test" &&
                s.expression.arguments[0]?.text?.startsWith(v.test + ":"),
            )
          : [];
        if (journeys.length !== 1)
          errors.push(v.id + ": missing critical journey in " + file);
      }
      if (v.id !== "not-found") routes.add(v.route ?? v.path);
    }
    for (const f of files(root, "app").filter((f) => /\/page\.tsx?$/.test(f))) {
      const route =
        f
          .replace(/^app/, "")
          .replace(/\/\([^)]+\)/g, "")
          .replace(/\/page\.tsx?$/, "") || "/";
      if (!routes.delete(route)) errors.push(f + ": unregistered page");
    }
    for (const path of routes) errors.push(path + ": missing page");
  } catch (e) {
    errors.push(e.message);
  }
  return errors;
}
