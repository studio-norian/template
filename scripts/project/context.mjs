import { execFileSync } from "node:child_process";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
const read = (f) => readFileSync(f, "utf8");
const json = (f) => JSON.parse(read(f));
const navigation =
  /navegaci[oó]n|navigation|sidebar|\bmen[uú](?:s|es)?(?!\p{L})/u.source;
const comparison =
  /compar[ae]|alternativ|propuestas|opciones de (?:men[uú]|navegaci[oó]n)|navigation (?:patterns|options)|menu (?:layouts|designs)/
    .source;
export const contracts = [
  [
    "version",
    "semver|versionar|versi[oó]n (?:de|del|propia)|product version|version bump|bump (?:the )?version",
    ["use-semver"],
    ["check:tauri-config", "check:tracked-files"],
    ["project:version", "template baseline"],
  ],
  [
    "upgrade",
    "actualiz.*plantilla|migr.*plantilla|template upgrade|upgrade.*template|template sync",
    ["use-template", "use-git"],
    ["test:template"],
    ["baseline", "protected paths", "rollback"],
  ],
  [
    "start",
    "(?:crear?|iniciar?|construye|construir|nuevo|nueva|start|create|build|new) (?:un |una |a |an )?(?:proyecto|producto|app|aplicación|project|product)\\b",
    ["use-template"],
    ["project:inventory"],
    ["identity", "first route", "validated product"],
  ],
  [
    "device",
    "webdriver|maestro|simulator|simulador",
    ["use-native-testing", "use-tauri2"],
    ["test:native"],
    ["target", "installed build", "navigation"],
  ],
  [
    "native",
    "tauri|android|\\bios\\b|webview|notif",
    ["use-tauri2", "use-native-testing"],
    ["test:native", "check:tauri-config", "test:notifications"],
    ["platform", "permissions", "device evidence"],
  ],
  [
    "identity",
    "identidad visual|direcci[oó]n visual|visual identity|(?:visual|brand|art) direction",
    ["design-direction", "design-ui-ux"],
    [],
    ["reference or alternatives", "navigation", "palette", "mobile cue"],
  ],
  [
    "ui",
    `dashboard|diseñ|design|pantalla|interfaz|layout|responsive|paleta de colores|colou?r palette|\\bui\\b|${navigation}`,
    ["design-ui-ux", "use-accessibility", "use-design-system"],
    ["lint:css", "ui:audit"],
    ["spacing", "keyboard", "responsive"],
  ],
  [
    "navigation-options",
    `^(?=[\\s\\S]*(?:${navigation}))(?=[\\s\\S]*(?:${comparison}))`,
    ["design-proposal", "design-review"],
    [],
    ["same destinations", "outbound and return path", "mobile and desktop"],
  ],
  [
    "feature",
    "crud|feature|modulo|módulo|formulario|crear clientes|reemplaz.*inicio|replace home",
    ["create-feature", "use-vitest", "design-ui-ux"],
    ["check:architecture", "check:i18n", "test:unit"],
    ["public API", "loading", "empty", "error", "journey"],
  ],
  [
    "auth",
    "login|auth|autentic|sesión",
    ["use-authentication", "use-app-security"],
    ["test:unit"],
    ["session expiry", "sign out"],
  ],
  [
    "api",
    "\\bapi\\b|\\brest\\b|endpoint",
    ["use-api-contracts", "use-zod", "use-tanstack-query"],
    ["typecheck"],
    ["response schema", "failure"],
  ],
  [
    "offline",
    "offline|sin conexión|reconex",
    ["use-offline-first", "use-data-persistence"],
    ["test:unit"],
    ["retry", "conflict"],
  ],
  [
    "storage",
    "persist|storage|sqlite|datos locales|almacenamiento local|guardar localmente",
    ["use-data-persistence"],
    ["test:unit"],
    ["migration", "recovery"],
  ],
  [
    "monitor",
    "observab|telemetr|logging",
    ["use-observability"],
    ["test:unit"],
    ["redaction"],
  ],
  [
    "deps",
    "dependenc|renovate",
    ["use-dependency-management"],
    ["check:unused", "test:unit"],
    ["lockfile", "compatibility"],
  ],
  [
    "charts",
    "gráfic|chart|visualiz",
    ["use-data-visualization"],
    ["lint:css"],
    ["units", "accessible table"],
  ],
  [
    "files",
    "exportar|archivo|upload|download",
    ["use-file-management"],
    ["test:unit"],
    ["size", "type", "cancellation"],
  ],
];
export function context(task) {
  const pkg = json("package.json"),
    caps = json("config/capabilities.json");
  const matches = contracts.filter(([, pattern]) =>
    new RegExp(pattern, "iu").test(task),
  );
  const skills = new Set(matches.flatMap((row) => row[2]));
  if (caps.firebase && /firebase|firestore/i.test(task))
    skills.add("use-firebase");
  if (!skills.size) skills.add("use-quality-tools");
  const checks = [
    ...new Set([...matches.flatMap((row) => row[3]), "lint", "typecheck"]),
  ].filter((name) => Object.hasOwn(pkg.scripts, name));
  return {
    project: {
      ...json("config/app.json"),
      ...caps,
      design: json("config/design.json").profile,
    },
    views: json("config/views.json").map((v) => v.path),
    features: readdirSync("features").filter((f) =>
      ["public.ts", "public.tsx"].some((name) =>
        existsSync("features/" + f + "/" + name),
      ),
    ),
    patterns: [
      ...read("components/shared/patterns.tsx").matchAll(
        /export (?:function|const) (\w+)/g,
      ),
    ].map((m) => m[1]),
    recommendedSkills: [...skills].filter((s) =>
      existsSync(".agents/skills/" + s + "/SKILL.md"),
    ),
    contracts: matches.map(([id, , , , expected]) => ({ id, expected })),
    requiredChecks: checks,
    forbidden: [
      "inline styles",
      "private feature imports",
      "credentials in client code",
    ],
  };
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const { values } = parseArgs({
    options: { verify: { type: "boolean" }, task: { type: "string" } },
  });
  if (!values.task?.trim()) throw Error("Specify --task TEXT");
  const report = context(values.task);
  console.log(JSON.stringify(report, null, 2));
  if (values.verify) {
    for (const check of report.requiredChecks)
      execFileSync(process.execPath, [process.env.npm_execpath, "run", check], {
        stdio: "inherit",
      });
    console.log(
      "Automated checks passed. Review contract evidence separately.",
    );
  }
}
