import { existsSync } from "node:fs";
import { pushBundle, unpackPush, deferPush } from "../project/optional.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { read, json } from "../project/files.mjs";
import {
  notificationPlan,
  notificationPermissions,
} from "../project/notifications.mjs";
import { enableFeature, modules } from "../project/modules.mjs";
import { pushIssues } from "../project/push-doctor.mjs";
import { validatePaths } from "../validation/tracked-files.mjs";
import { runInNewContext } from "node:vm";

test("notification setup retains SQL in either activation order", () => {
  const source = "default = []";
  for (const pair of [
    ["sqlite", "notifications"],
    ["notifications", "sqlite"],
  ]) {
    const cargo = pair.reduce(enableFeature, source);
    assert.deepEqual(JSON.parse(cargo.slice(10)), pair);
    assert.throws(() => enableFeature(cargo, pair[0]));
  }
});
test("activation preserves all builds and only grants specific permissions", () => {
  const pkg = json("package.json");
  const writes = new Map();
  const input = (f) => {
    if (f === "lib/push/firebase.ts") return "// Push adapter disabled";
    if (f === "src-tauri/Cargo.toml") return "default = []";
    if (f.endsWith("default.json")) return '{"permissions":["core:default"]}';
    if (f.endsWith(".entitlements")) return "<plist><dict/></plist>";
    if (f.endsWith("macos.conf.json")) return '{"bundle":{"macOS":{}}}';
    return read(f);
  };
  notificationPlan(pkg, { firebase: "13" }, input, (k, v) => writes.set(k, v));
  for (const script of [
    "web:build",
    "desktop:build",
    "android:build",
    "ios:build",
  ])
    assert.ok(pkg.scripts[script]);
  assert.ok(pkg.devDependencies[modules.native.dependency]);
  assert.deepEqual(
    JSON.parse(writes.get("src-tauri/capabilities/default.json")).permissions,
    ["core:default", ...notificationPermissions],
  );
  assert.match(writes.get("lib/push/firebase.ts"), /serviceWorkerRegistration/);
  assert.match(
    writes.get("src-tauri/gen/apple/app_iOS/app_iOS.entitlements"),
    /aps-environment/,
  );
  assert.throws(() =>
    notificationPlan(
      pkg,
      {},
      (f) => writes.get(f) ?? input(f),
      () => {},
    ),
  );
});
test("credential diagnostics are optional, validate target and never echo credentials", () => {
  assert.deepEqual(pushIssues({}), []);
  const env = {
    NEXT_PUBLIC_PUSH_ENABLED: "true",
    NEXT_PUBLIC_FIREBASE_ENABLED: "true",
    NEXT_PUBLIC_PUSH_URL: "https://example.test",
  };
  assert.equal(pushIssues(env, "android", "com.example.app").length, 1);
  assert.deepEqual(
    pushIssues(env, "android", "com.example.app", {
      client: [
        {
          client_info: {
            android_client_info: { package_name: "com.example.app.debug" },
          },
        },
      ],
    }),
    [],
  );
  assert.ok(
    pushIssues({
      ...env,
      NEXT_PUBLIC_PUSH_URL: "https://user:password@example.test",
    }).every((s) => !s.includes("password")),
  );
  assert.equal(
    validatePaths([
      "keys/foo.p8",
      "google-services.json",
      "GoogleService-Info.plist",
      "push-server/service-account.json",
    ]).length,
    4,
  );
});
test("worker delivers data once and never opens external notifications", async () => {
  const handlers = {},
    notifications = [],
    opened = [];
  const worker = "public/push-worker.js";
  runInNewContext(
    existsSync(pushBundle) ? unpackPush().get(worker) : read(worker),
    {
      URL,
      self: {
        addEventListener: (name, fn) => {
          handlers[name] = fn;
        },
        registration: {
          showNotification: (...args) => notifications.push(args),
        },
        clients: { openWindow: (url) => opened.push(url) },
        location: { origin: "https://example.test" },
      },
    },
  );
  handlers.push({
    data: {
      json: () => ({
        data: { title: "Alert", body: "Hello", route: "/settings" },
      }),
    },
    waitUntil: () => {},
  });
  assert.equal(notifications.length, 1);
  for (const route of [
    "/settings",
    "//other.test",
    "https://other.test",
    "/../outside",
  ]) {
    handlers.notificationclick({
      notification: { data: { route }, close() {} },
      waitUntil: () => {},
    });
  }
  assert.deepEqual(opened, [
    "https://example.test/?pushRoute=%2Fsettings",
    ...Array(3).fill("https://example.test/"),
  ]);
});

test("offline notifications round-trip all sources without installing a sender", () => {
  const files = new Map();
  const source = existsSync(pushBundle) ? unpackPush() : null;
  deferPush(
    (f) => (source ? source.get(f) : read(f)),
    (f, data) => files.set(f, data),
  );
  const restored = unpackPush(files.get(pushBundle));
  assert.equal(files.has("push-server/server.mjs"), false);
  assert.match(files.get("lib/push/config.ts"), /enabled = false/);
  for (const [f, data] of restored)
    assert.equal(data, source ? source.get(f) : read(f));
});
