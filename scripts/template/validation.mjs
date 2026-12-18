import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

export function verifyProject(root) {
  const has = (f) => fs.existsSync(path.join(root, f));
  const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), "utf8"));
  const pkg = read("package.json");
  if (!pkg.scripts?.["check:all"]) throw Error("Missing mandatory check:all");
  const caps = has("config/capabilities.json")
    ? read("config/capabilities.json")
    : null;
  const native = caps
    ? caps.platforms.some((p) => p !== "web")
    : has("src-tauri/Cargo.toml");
  if (native && !has("src-tauri/Cargo.toml"))
    throw Error("Missing native manifest");
  const run = (cmd, args) =>
    execFileSync(cmd, args, {
      cwd: root,
      stdio: "inherit",
      shell: process.platform === "win32" && cmd === "npm",
    });
  const changed = execFileSync("git", ["diff", "HEAD", "--name-only"], {
    cwd: root,
    encoding: "utf8",
  }).split("\n");
  const refresh = changed.some((f) =>
    ["package.json", "package-lock.json"].includes(f),
  );
  run("npm", [
    refresh || !has("package-lock.json") ? "install" : "ci",
    "--ignore-scripts",
    "--no-audit",
    "--no-fund",
    "--prefer-offline",
  ]);
  if (native)
    run("cargo", [
      "check",
      "--manifest-path",
      "src-tauri/Cargo.toml",
      ...(changed.includes("src-tauri/Cargo.toml") ? [] : ["--locked"]),
    ]);
  run("npm", ["run", "check:all"]);
  for (const file of ["package-lock.json", "src-tauri/Cargo.lock"])
    if (has(file)) run("git", ["add", "--", file]);
}
export function assertResolved(git) {
  if (git("ls-files", "-u"))
    throw Error("Resolve all Git conflicts before recording a baseline");
}
