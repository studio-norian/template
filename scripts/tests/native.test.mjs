import { spawnSync } from "node:child_process";
import test from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { buildPlan, nativeTargets } from "../native-targets.mjs";
import { identityPlan } from "../native-identity.mjs";

test("every testing target produces a debug build on its intended host", () => {
  for (const [name, target] of Object.entries(nativeTargets)) {
    if (name === "ios:app-store") continue;
    const plan = buildPlan(name, {
      platform: target.host ?? "linux",
      env: { APPLE_DEVELOPMENT_TEAM: "TESTTEAM" },
    });
    assert.ok(plan.args.includes("--debug"), name);
    if (target.host)
      assert.throws(() => buildPlan(name, { platform: "other" }), /requires/);
  }
});
test("release signing fails before invoking native toolchains", () => {
  for (const name of ["windows", "macos", "android", "ios:device"]) {
    assert.throws(
      () =>
        buildPlan(name, {
          release: true,
          platform: nativeTargets[name].host ?? "linux",
        }),
      /Set/,
    );
  }
  assert.throws(
    () =>
      buildPlan("macos", {
        release: true,
        platform: "darwin",
        env: { APPLE_SIGNING_IDENTITY: "-" },
      }),
    /real signing/,
  );
  assert.throws(
    () => buildPlan("ios:app-store", { platform: "darwin" }),
    /requires --release/,
  );
});
test("architecture packaging and profile overrides remain deliberate", () => {
  const plan = buildPlan("windows:arm64", {
    platform: "win32",
    release: true,
    env: { WINDOWS_SIGN_COMMAND: "sign-tool %1" },
  });
  assert.ok(plan.args.includes("nsis"));
  assert.ok(!plan.args.includes("--debug"));
  assert.equal(
    JSON.parse(plan.args[plan.args.indexOf("--config") + 1]).bundle.windows
      .signCommand,
    "sign-tool %1",
  );
  assert.throws(
    () =>
      buildPlan("linux", {
        platform: "linux",
        extra: ["--config=custom.json"],
      }),
    /overrides/,
  );
});
test("identity plan synchronizes native projects without mutating the template", () => {
  const root = fileURLToPath(new URL("../../", import.meta.url));
  const plan = identityPlan(root, "Example Product", "org.example.product");
  assert.match(plan.to, /org\/example\/product\/MainActivity.kt$/);
  assert.equal(
    JSON.parse(plan.changes.get("src-tauri/tauri.conf.json")).identifier,
    "org.example.product",
  );
  assert.match(
    plan.changes.get("src-tauri/gen/apple/project.yml"),
    /PRODUCT_NAME: "Example Product"/,
  );
  assert.match(plan.changes.get(plan.from), /^package org.example.product/);
  assert.throws(
    () => identityPlan(root, "Bad\nName", "org.example.product"),
    /Name/,
  );
  assert.throws(
    () => identityPlan(root, "Product", "../outside"),
    /identifier/,
  );
});

test("native help validates targets without requiring SDKs or signing", () => {
  const cli = fileURLToPath(new URL("../native.mjs", import.meta.url));
  const run = (...args) =>
    spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });
  assert.match(run("build", "--help").stdout, /Usage:/);
  assert.match(
    run("build", "unknown", "--help").stderr,
    /Unknown native target/,
  );
  const ios = run("build", "ios:device", "--help");
  assert.equal(ios.status, 0, ios.stderr);
  assert.match(
    ios.stdout,
    process.platform === "darwin" ? /--archive-only/ : /iOS requires macOS/,
  );
  const simulator = run("build", "ios:simulator", "--help");
  assert.equal(simulator.status, 0, simulator.stderr);
  assert.match(simulator.stdout, /--archive-only/);
});
