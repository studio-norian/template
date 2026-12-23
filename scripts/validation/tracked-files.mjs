import { execFileSync } from "node:child_process";

export function validatePaths(paths) {
  const forbidden = [
    /(^|\/)(google-services\.json|GoogleService-Info\.plist|[^/]*firebase-adminsdk[^/]*\.json|[^/]*service-account[^/]*\.json|[^/]+\.p8)$/i,
    /(^|\/)(node_modules|\.next|coverage|\.vitest|playwright-report|test-results)\//,
    /^(out|build|src-tauri\/target|src-tauri\/gen\/schemas)\//,
    /(^|\/)(next-env\.d\.ts|\.DS_Store)$|\.tsbuildinfo$/,
    /^src-tauri\/gen\/android\/(?:.*\/)?(build|\.gradle|\.cxx|\.tauri|\.externalNativeBuild|captures)\//,
    /^src-tauri\/gen\/android\/(?:.*\/)?(?:local\.properties|tauri\.properties|tauri\.settings\.gradle|tauri\.build\.gradle\.kts|proguard-tauri\.pro)$/,
    /^src-tauri\/gen\/android\/app\/src\/main\/(?:.*\/generated\/|jniLibs\/.*\.so$|assets\/tauri\.conf\.json$)/,
    /^src-tauri\/gen\/apple\/(?:build|Externals|Pods|assets)\//,
    /\/xcuserdata\/|\.xcarchive\/|\.(?:apk|aab|ipa|dmg|msi|deb|rpm|AppImage)$/i,
  ];
  return paths
    .filter((file) => forbidden.some((pattern) => pattern.test(file)))
    .map(
      (file) =>
        `${file}: generated artifact is in the Git index; unstage/untrack it and keep the ignore rule`,
    );
}
// A product consumes releases. Only validated updater transactions may
// replace the baseline, including the inverse transaction during rollback.
export function baselineChange(previous, next, history) {
  if (previous === next || previous === null) return true;
  const matches = (text, undo) => {
    if (!text) return false;
    const value = JSON.parse(text);
    const id = value?.lastUpdate;
    if (!/^[a-f0-9]{64}$/.test(id)) return false;
    const record = history(id, undo);
    return (
      record?.validated === true &&
      record.id === id &&
      record.file === ".template-sync.json" &&
      JSON.stringify({ ...record.state, lastUpdate: id }) ===
        JSON.stringify(value)
    );
  };
  return matches(next, false) || matches(previous, true);
}

export function validate(root, environment = process.env) {
  const git = (...args) =>
    execFileSync("git", args, {
      cwd: root,
      env: environment,
      encoding: "utf8",
    });
  const paths = git("ls-files", "--cached", "-z").split("\0").filter(Boolean);
  const issues = validatePaths(paths);
  const file = ".template-sync.json";
  if (!git("diff", "--cached", "--name-only", "--", file).trim()) return issues;
  const before = git(
    "diff",
    "--cached",
    "--diff-filter=A",
    "--name-only",
    "--",
    file,
  ).trim()
    ? null
    : git("show", "HEAD:" + file);
  const after = paths.includes(file) ? git("show", ":" + file) : null;
  if (
    !baselineChange(before, after, (id, undo) => {
      const path = ".template/history/" + id + ".json";
      if (
        !git(
          "diff",
          "--cached",
          "--diff-filter=" + (undo ? "D" : "A"),
          "--name-only",
          "--",
          path,
        ).trim()
      )
        return null;
      const record = JSON.parse(git("show", (undo ? "HEAD:" : ":") + path));
      if (!/^[a-f0-9]{40,64}$/.test(record.head)) return null;
      if (undo) {
        const prior = git(
          "ls-tree",
          "--name-only",
          record.head,
          "--",
          file,
        ).trim()
          ? git("show", record.head + ":" + file)
          : null;
        if (prior !== after) return null;
      } else if (record.head !== git("rev-parse", "HEAD").trim()) return null;
      return record;
    })
  )
    issues.push(
      file +
        ": read-only template baseline. Use template:update or template:rollback.",
    );
  return issues;
}
