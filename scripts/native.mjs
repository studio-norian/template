import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { availablePort } from "./local-port.mjs";
import { buildPlan, nativeTargets, targetFor } from "./native-targets.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const local = path.join(root, ".env.local");
const env = {
  ...(existsSync(local) ? parseEnv(readFileSync(local, "utf8")) : {}),
  ...process.env,
};
if (!env.NDK_HOME && env.ANDROID_HOME)
  env.NDK_HOME = path.join(env.ANDROID_HOME, "ndk", "27.1.12297006");
const [action, requestedName, ...rest] = process.argv.slice(2);
const name =
  requestedName === "desktop" && action !== "dev"
    ? { darwin: "macos", win32: "windows", linux: "linux" }[process.platform]
    : requestedName;

function run(command, args, stdio = "inherit") {
  return spawnSync(command, args, {
    cwd: root,
    env,
    stdio,
    encoding: "utf8",
    shell: false,
  });
}

const usage =
  "Usage: node scripts/native.mjs list | doctor <target> | build <target> [--release] [--ci] | dev <desktop|android|ios>";
try {
  if (
    ["--help", "-h"].includes(action) ||
    (["build", "dev"].includes(action) &&
      ["--help", "-h"].includes(requestedName))
  ) {
    console.log(usage);
  } else if (action === "list") {
    for (const [key, target] of Object.entries(nativeTargets))
      console.log(
        `${key}: host=${target.host ?? "macOS/Windows/Linux"}; Rust=${target.rust.join(", ") || "host target"}`,
      );
  } else if (action === "doctor") {
    const target = targetFor(name);
    let missing = false;
    const check = (ok, message) => {
      console.log(`${ok ? "OK" : "MISSING"}: ${message}`);
      if (!ok) missing = true;
    };
    check(
      !target.host || target.host === process.platform,
      `${name} host ${target.host ?? "macOS/Windows/Linux"} (current ${process.platform}/${process.arch})`,
    );
    for (const tool of [
      "rustc",
      "cargo",
      ...(name.startsWith("android") ? ["java"] : []),
    ])
      check(
        run(tool, [tool === "java" ? "-version" : "--version"], "pipe")
          .status === 0,
        `${tool} executable`,
      );
    const installed = run("rustup", ["target", "list", "--installed"], "pipe");
    check(installed.status === 0, "rustup available");
    const targets = new Set(installed.stdout?.trim().split(/\s+/));
    for (const rust of target.rust)
      check(
        targets.has(rust),
        `Rust target ${rust} (install: rustup target add ${rust})`,
      );
    if (name.startsWith("android")) {
      for (const key of ["JAVA_HOME", "ANDROID_HOME", "NDK_HOME"])
        check(
          Boolean(env[key] && existsSync(env[key])),
          `${key} points to an installed toolchain`,
        );
      if (env.ANDROID_HOME) {
        check(
          existsSync(path.join(env.ANDROID_HOME, "build-tools", "37.0.0")),
          "Android Build-Tools 37.0.0",
        );
        check(
          ["android-37", "android-37.0"].some((platform) =>
            existsSync(
              path.join(env.ANDROID_HOME, "platforms", platform, "android.jar"),
            ),
          ),
          "Android SDK platform 37",
        );
      }
    }
    if (target.host === "darwin" && process.platform === "darwin")
      check(
        run("xcodebuild", ["-version"], "pipe").status === 0,
        "Full Xcode selected (not Command Line Tools only)",
      );
    if (name.startsWith("ios:") && !name.includes("simulator"))
      check(
        Boolean(env.APPLE_DEVELOPMENT_TEAM),
        "APPLE_DEVELOPMENT_TEAM (certificate/profile still required in Xcode)",
      );
    if (name.startsWith("linux") && process.platform === "linux")
      check(
        run("pkg-config", ["--exists", "webkit2gtk-4.1", "openssl"], "pipe")
          .status === 0,
        "WebKitGTK 4.1/OpenSSL development packages",
      );
    console.log(
      "This checks prerequisites only; see .agents/state/native.md for SDKs, signing and runtime verification.",
    );
    process.exitCode = missing ? 1 : 0;
  } else if (action === "build" || action === "dev") {
    if (action === "build") targetFor(name);
    if (action === "dev" && !["desktop", "android", "ios"].includes(name))
      throw new Error("Dev target must be desktop, android or ios.");
    let args;
    if (rest.includes("--help") || rest.includes("-h")) {
      const platform = name.split(":")[0];
      args = [
        ...(["ios", "android"].includes(platform) ? [platform] : []),
        action,
        "--help",
      ];
    } else if (action === "dev") {
      if (name === "ios" && process.platform !== "darwin")
        throw new Error("iOS development requires macOS.");
      const { build } = JSON.parse(
        readFileSync(path.join(root, "src-tauri/tauri.conf.json"), "utf8"),
      );
      const overrides = [];
      if (
        build.beforeDevCommand === "npm run dev" &&
        /^http:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(build.devUrl)
      ) {
        const port = await availablePort(new URL(build.devUrl).port || 80);
        const devUrl = `http://127.0.0.1:${port}`;
        console.log("Tauri development:", devUrl);
        overrides.push(
          "--config",
          JSON.stringify({
            build: {
              devUrl,
              beforeDevCommand: `npm run dev -- --port ${port} --strict`,
            },
          }),
        );
      }
      args = [
        ...(name === "desktop" ? [] : [name]),
        "dev",
        ...overrides,
        ...rest,
      ];
    } else {
      args = buildPlan(name, {
        release: rest.includes("--release"),
        extra: rest.filter((arg) => arg !== "--release" && arg !== "--"),
        env,
      }).args;
      // Tauri forwards TAURI_* variables into its isolated Xcode environment.
      if (name.startsWith("ios:"))
        env.TAURI_TEMPLATE_IOS_ARCH =
          name === "ios:simulator:intel" ? "x86_64" : "arm64";
      if (
        name.startsWith("android") &&
        rest.includes("--release") &&
        !existsSync(env.ANDROID_KEYSTORE_PATH)
      )
        throw new Error(
          "ANDROID_KEYSTORE_PATH does not exist; use an absolute path to your existing keystore.",
        );
    }
    // Tauri only registers the iOS subcommand on macOS.
    if (
      args[0] === "ios" &&
      args.includes("--help") &&
      process.platform !== "darwin"
    ) {
      const command =
        action === "build" ? targetFor(name).args : ["ios", "dev"];
      console.log(
        "iOS requires macOS. Run on macOS: tauri " +
          command.join(" ") +
          " --help",
      );
    } else {
      const result = run(process.execPath, [
        path.join(root, "node_modules/@tauri-apps/cli/tauri.js"),
        ...args,
      ]);
      if (result.error) throw result.error;
      process.exitCode = result.status ?? 1;
    }
  } else {
    throw new Error(usage);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
