import { existsSync, readFileSync } from "node:fs";
import { gzipSync, gunzipSync } from "node:zlib";

// Fixed destinations only. Never interpret archive keys as paths.
export const pushBundle = "scripts/project/notifications.gz";
const adapters = {
  "features/settings/components/push-settings.tsx":
    "export function PushSettings() {\n  return null;\n}\n",
  "lib/push/config.ts": "export const enabled = false;\n",
  "lib/push/client.ts": `export function setPushIdentity(user: unknown) {
  void user;
}
export function startPush(navigate: (path: string) => void) {
  void navigate;
  return () => undefined;
}
`,
};
export const deferredPush = [
  "lib/platform/push.ts",
  "lib/push/firebase.ts",
  "lib/push/testing/client.test.ts",
  "lib/push/types.ts",
  "lib/push/worker.ts",
  "public/push-worker.js",
  "push-server/package-lock.json",
  "push-server/package.json",
  "push-server/providers.mjs",
  "push-server/server.mjs",
  "push-server/server.test.mjs",
  "push-server/service.mjs",
];
const paths = [...deferredPush, ...Object.keys(adapters)];
export function deferPush(readSource, write) {
  const data = Object.fromEntries(
    paths.map((file) => [file, readSource(file).replaceAll("\r\n", "\n")]),
  );
  write(pushBundle, gzipSync(JSON.stringify(data), { level: 9 }));
  for (const [file, content] of Object.entries(adapters)) write(file, content);
}
export function unpackPush(buffer = readFileSync(pushBundle)) {
  const data = JSON.parse(
    gunzipSync(buffer, { maxOutputLength: 4 * 1024 * 1024 }),
  );
  return new Map(
    paths.map((file) => {
      if (typeof data[file] !== "string")
        throw Error("Incomplete notification package: " + file);
      return [file, data[file]];
    }),
  );
}
export function restorePush(plan, read) {
  if (!existsSync(pushBundle)) return;
  for (const [file, data] of unpackPush()) {
    if (
      Object.hasOwn(adapters, file)
        ? read(file) !== adapters[file]
        : existsSync(file)
    )
      throw Error("Review existing notification file: " + file);
    plan.set(file, data);
  }
  plan.set(pushBundle, null);
}
