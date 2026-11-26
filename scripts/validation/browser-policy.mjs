import { exists } from "./common.mjs";
import { parse, property, ts, unwrap } from "./source.mjs";

// Inspect source without executing arbitrary configuration or starting a browser.
export function validateBrowserPolicy(root) {
  const file = "playwright.config.ts";
  const errors = [];
  const fail = (message) => errors.push(`${file}: ${message}`);
  if (!exists(root, file))
    return [`${file}: restore the critical E2E configuration`];
  const source = parse(root, file);
  const exported = unwrap(
    source.statements.find(ts.isExportAssignment)?.expression,
  );
  const config =
    exported &&
    ts.isCallExpression(exported) &&
    exported.expression.getText(source) === "defineConfig" &&
    exported.arguments.length === 1
      ? unwrap(exported.arguments[0])
      : undefined;
  function object(node, allowed, label) {
    if (!node || !ts.isObjectLiteralExpression(node)) {
      fail(`${label} must be a literal object`);
      return false;
    }
    const names = new Set();
    for (const entry of node.properties) {
      const name =
        ts.isPropertyAssignment(entry) &&
        (ts.isIdentifier(entry.name) || ts.isStringLiteral(entry.name))
          ? entry.name.text
          : null;
      if (!name || names.has(name) || !allowed.includes(name))
        fail(
          `${label} contains an unsupported override, duplicate or computed property`,
        );
      names.add(name);
    }
    return true;
  }
  function literal(node, key, expected) {
    const value = property(node, key);
    const actual =
      value &&
      (ts.isStringLiteral(value)
        ? value.text
        : ts.isNumericLiteral(value)
          ? Number(value.text)
          : value.kind === ts.SyntaxKind.TrueKeyword
            ? true
            : value.kind === ts.SyntaxKind.FalseKeyword
              ? false
              : undefined);
    if (actual !== expected) fail(`${key} must be ${JSON.stringify(expected)}`);
  }
  if (
    !object(
      config,
      [
        "testDir",
        "fullyParallel",
        "forbidOnly",
        "retries",
        "workers",
        "reporter",
        "use",
        "projects",
        "webServer",
      ],
      "config",
    )
  )
    return errors;
  literal(config, "testDir", "./testing/e2e");
  literal(config, "forbidOnly", true);
  literal(config, "retries", 0);
  const server = property(config, "webServer");
  if (
    object(
      server,
      ["command", "url", "reuseExistingServer", "timeout", "env"],
      "webServer",
    )
  ) {
    literal(
      server,
      "command",
      "npm run web:build && npm run web:preview -- --port 4183",
    );
    literal(server, "url", "http://127.0.0.1:4183");
    literal(server, "reuseExistingServer", false);
    const env = property(server, "env");
    if (
      object(
        env,
        ["NEXT_PUBLIC_FIREBASE_ENABLED", "NEXT_PUBLIC_FIREBASE_USE_EMULATORS"],
        "webServer.env",
      )
    ) {
      literal(env, "NEXT_PUBLIC_FIREBASE_ENABLED", "false");
      literal(env, "NEXT_PUBLIC_FIREBASE_USE_EMULATORS", "false");
    }
  }
  const projects = property(config, "projects");
  if (!projects || !ts.isArrayLiteralExpression(projects))
    fail("projects must be a literal array");
  else {
    const names = [];
    for (const project of projects.elements) {
      if (object(project, ["name", "use"], "project")) {
        const name = property(project, "name");
        names.push(name && ts.isStringLiteral(name) ? name.text : null);
      }
    }
    if (
      names.length !== 3 ||
      new Set(names).size !== 3 ||
      !["chromium", "firefox", "webkit"].every((name) => names.includes(name))
    )
      fail(
        "retain the Chromium, Firefox and WebKit projects without selection overrides",
      );
  }
  return errors;
}
