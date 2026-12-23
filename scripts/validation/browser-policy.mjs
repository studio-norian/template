import { exists } from "./common.mjs";
import { parse, property, ts, unwrap, variables } from "./source.mjs";

// Inspect source without executing arbitrary configuration or starting a browser.
export function validateBrowserPolicy(root) {
  const file = "playwright.config.ts";
  const errors = [];
  const fail = (message) => errors.push(`${file}: ${message}`);
  if (!exists(root, file))
    return [`${file}: restore the critical E2E configuration`];
  const source = parse(root, file);
  const text = (node) =>
    node?.getText(source).replace(/\s+/g, " ").trim() ?? "";
  const variablesByName = variables(source);
  const expectedPort = 'testPort("E2E_PORT", 4183)';
  const expectedUrl = "`http://127.0.0.1:${e2ePort}`";
  const expectedCommand =
    "`npm run web:build && npm run web:preview -- --port ${e2ePort} --strict`";
  if (text(variablesByName.get("e2ePort")) !== expectedPort)
    fail(
      `e2ePort must be ${expectedPort} so concurrent runs can isolate their preview servers`,
    );
  if (text(variablesByName.get("e2eUrl")) !== expectedUrl)
    fail("e2eUrl must derive from e2ePort");
  const isVariable = (node, name) =>
    node && ts.isIdentifier(node) && node.text === name;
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
  const use = property(config, "use");
  if (object(use, ["baseURL", "trace", "screenshot"], "use")) {
    if (!isVariable(property(use, "baseURL"), "e2eUrl"))
      fail("use.baseURL must be e2eUrl");
  }
  const server = property(config, "webServer");
  if (
    object(
      server,
      ["command", "url", "reuseExistingServer", "timeout", "env"],
      "webServer",
    )
  ) {
    const command = property(server, "command");
    if (
      !command ||
      !ts.isTemplateExpression(command) ||
      text(command) !== expectedCommand
    )
      fail(`command must be ${expectedCommand}`);
    if (!isVariable(property(server, "url"), "e2eUrl"))
      fail("url must be e2eUrl");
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
