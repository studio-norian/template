import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";
export function pushIssues(env, target, appId, android) {
  if (!env.NEXT_PUBLIC_PUSH_ENABLED || env.NEXT_PUBLIC_PUSH_ENABLED === "false")
    return [];
  const errors = [];
  if (env.NEXT_PUBLIC_PUSH_ENABLED !== "true")
    errors.push("NEXT_PUBLIC_PUSH_ENABLED must be true or false");
  const url = URL.parse(env.NEXT_PUBLIC_PUSH_URL ?? "");
  if (
    !url ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    !(
      url.protocol === "https:" ||
      (url.protocol === "http:" &&
        ["localhost", "127.0.0.1"].includes(url.hostname))
    )
  )
    errors.push("Configure NEXT_PUBLIC_PUSH_URL with HTTPS or loopback HTTP");
  if (
    env.NEXT_PUBLIC_FIREBASE_ENABLED !== "true" &&
    env.NEXT_PUBLIC_PUSH_ANONYMOUS !== "true"
  )
    errors.push("Enable Firebase authentication or NEXT_PUBLIC_PUSH_ANONYMOUS");
  if (!target || env.NEXT_PUBLIC_PUSH_ANONYMOUS === "true") {
    for (const key of [
      "PROJECT_ID",
      "API_KEY",
      "APP_ID",
      "MESSAGING_SENDER_ID",
    ]) {
      if (
        !(
          env["NEXT_PUBLIC_PUSH_" + key] || env["NEXT_PUBLIC_FIREBASE_" + key]
        )?.trim()
      )
        errors.push("Missing Firebase " + key);
    }
  }
  if (
    !target &&
    !/^[\w-]{87}$/.test(
      env.NEXT_PUBLIC_PUSH_VAPID_KEY ||
        env.NEXT_PUBLIC_FIREBASE_VAPID_KEY ||
        "",
    )
  )
    errors.push("Configure the public Web Push VAPID key");
  if (target?.startsWith("android")) {
    const names =
      android?.client?.map(
        (c) => c.client_info?.android_client_info?.package_name,
      ) ?? [];
    if (!names.includes(appId) && !names.includes(appId + ".debug"))
      errors.push(
        "Provide a matching google-services.json for " +
          appId +
          " or its debug application ID",
      );
  }
  return errors;
}
export function checkPush(target, appId) {
  const file = "src-tauri/gen/android/app/google-services.json";
  const env = Object.assign(
    {},
    ...[".env", ".env.local"]
      .filter((f) => existsSync(f))
      .map((f) => parseEnv(readFileSync(f, "utf8"))),
    process.env,
  );
  return pushIssues(
    env,
    target,
    appId,
    target?.startsWith("android") && existsSync(file)
      ? JSON.parse(readFileSync(file, "utf8"))
      : null,
  );
}
