export const nativeTargets = {
  macos: { host: "darwin", rust: [], args: ["build", "--bundles", "app,dmg"] },
  "macos:universal": {
    host: "darwin",
    rust: ["aarch64-apple-darwin", "x86_64-apple-darwin"],
    args: [
      "build",
      "--target",
      "universal-apple-darwin",
      "--bundles",
      "app,dmg",
    ],
  },
  "macos:arm64": {
    host: "darwin",
    rust: ["aarch64-apple-darwin"],
    args: ["build", "--target", "aarch64-apple-darwin", "--bundles", "app,dmg"],
  },
  "macos:x64": {
    host: "darwin",
    rust: ["x86_64-apple-darwin"],
    args: ["build", "--target", "x86_64-apple-darwin", "--bundles", "app,dmg"],
  },
  windows: {
    host: "win32",
    rust: ["x86_64-pc-windows-msvc"],
    args: [
      "build",
      "--target",
      "x86_64-pc-windows-msvc",
      "--bundles",
      "nsis,msi",
    ],
  },
  "windows:arm64": {
    host: "win32",
    rust: ["aarch64-pc-windows-msvc"],
    args: ["build", "--target", "aarch64-pc-windows-msvc", "--bundles", "nsis"],
  },
  "windows:x86": {
    host: "win32",
    rust: ["i686-pc-windows-msvc"],
    args: [
      "build",
      "--target",
      "i686-pc-windows-msvc",
      "--bundles",
      "nsis,msi",
    ],
  },
  linux: {
    host: "linux",
    rust: [],
    args: ["build", "--bundles", "deb,rpm,appimage"],
  },
  "linux:x64": {
    host: "linux",
    rust: ["x86_64-unknown-linux-gnu"],
    args: [
      "build",
      "--target",
      "x86_64-unknown-linux-gnu",
      "--bundles",
      "deb,rpm,appimage",
    ],
  },
  "linux:arm64": {
    host: "linux",
    rust: ["aarch64-unknown-linux-gnu"],
    args: [
      "build",
      "--target",
      "aarch64-unknown-linux-gnu",
      "--bundles",
      "deb,rpm,appimage",
    ],
  },
  "linux:armv7": {
    host: "linux",
    rust: ["armv7-unknown-linux-gnueabihf"],
    args: [
      "build",
      "--target",
      "armv7-unknown-linux-gnueabihf",
      "--bundles",
      "deb,rpm",
    ],
  },
  android: {
    host: null,
    rust: [
      "aarch64-linux-android",
      "armv7-linux-androideabi",
      "i686-linux-android",
      "x86_64-linux-android",
    ],
    args: ["android", "build", "--apk"],
  },
  "android:aab": {
    host: null,
    rust: [
      "aarch64-linux-android",
      "armv7-linux-androideabi",
      "i686-linux-android",
      "x86_64-linux-android",
    ],
    args: ["android", "build", "--aab"],
  },
  "ios:simulator": {
    host: "darwin",
    rust: ["aarch64-apple-ios-sim"],
    args: [
      "ios",
      "build",
      "--target",
      "aarch64-sim",
      "--no-sign",
      "--archive-only",
    ],
  },
  "ios:simulator:intel": {
    host: "darwin",
    rust: ["x86_64-apple-ios"],
    args: ["ios", "build", "--target", "x86_64", "--no-sign", "--archive-only"],
  },
  "ios:device": {
    host: "darwin",
    rust: ["aarch64-apple-ios"],
    args: [
      "ios",
      "build",
      "--target",
      "aarch64",
      "--export-method",
      "debugging",
    ],
  },
  "ios:app-store": {
    host: "darwin",
    rust: ["aarch64-apple-ios"],
    args: [
      "ios",
      "build",
      "--target",
      "aarch64",
      "--export-method",
      "app-store-connect",
    ],
  },
};

export function targetFor(name) {
  if (!Object.hasOwn(nativeTargets, name))
    throw new Error(
      `Unknown native target ${name}. Choose: ${Object.keys(nativeTargets).join(", ")}`,
    );
  return nativeTargets[name];
}

export function buildPlan(
  name,
  { release = false, env = {}, platform = process.platform, extra = [] } = {},
) {
  const target = targetFor(name);
  if (target.host && target.host !== platform)
    throw new Error(
      `${name} requires a ${target.host} host/CI runner; current host is ${platform}.`,
    );
  if (name === "ios:app-store" && !release)
    throw new Error("ios:app-store requires --release.");
  const args = [...target.args];
  const required = (key) => {
    if (!env[key]?.trim())
      throw new Error(
        `Set ${key} in .env.local or the process/CI environment.`,
      );
    return env[key].trim();
  };
  if (name.startsWith("ios:") && !name.includes("simulator"))
    required("APPLE_DEVELOPMENT_TEAM");
  if (!release) args.push("--debug");
  if (name.startsWith("windows")) {
    if (!release) args.push("--no-sign");
    else {
      const command = env.WINDOWS_SIGN_COMMAND?.trim();
      const thumbprint = env.WINDOWS_CERTIFICATE_THUMBPRINT?.trim();
      if (command && thumbprint)
        throw new Error(
          "Choose WINDOWS_SIGN_COMMAND or WINDOWS_CERTIFICATE_THUMBPRINT, not both.",
        );
      const windows = command
        ? { signCommand: command }
        : {
            certificateThumbprint: required("WINDOWS_CERTIFICATE_THUMBPRINT"),
            digestAlgorithm: "sha256",
            timestampUrl:
              env.WINDOWS_TIMESTAMP_URL || "http://timestamp.digicert.com",
            tsp: true,
          };
      args.push("--config", JSON.stringify({ bundle: { windows } }));
    }
  }
  if (name.startsWith("macos") && release) {
    const identity = required("APPLE_SIGNING_IDENTITY");
    if (identity === "-")
      throw new Error(
        "Release macOS builds require a real signing identity, not ad-hoc '-'.",
      );
    args.push(
      "--config",
      JSON.stringify({ bundle: { macOS: { signingIdentity: identity } } }),
    );
  }
  if (name.startsWith("android") && release) {
    for (const key of [
      "ANDROID_KEYSTORE_PATH",
      "ANDROID_KEYSTORE_PASSWORD",
      "ANDROID_KEY_ALIAS",
      "ANDROID_KEY_PASSWORD",
    ])
      required(key);
  }
  if (name.startsWith("linux")) args.push("--no-sign");
  // Keep target/profile/signing choices owned by this wrapper; use tauri directly for custom builds.
  if (
    extra.some(
      (arg) =>
        /^(--config|--debug|--no-sign|--target|--bundles|--export-method)(=|$)/.test(
          arg,
        ) || /^-[cdtb]$/.test(arg),
    )
  ) {
    throw new Error(
      "Target/profile overrides belong in native-targets.mjs or a direct tauri invocation.",
    );
  }
  return { target, args: [...args, ...extra] };
}
