import { treeIndex, classify, digest } from "./state.mjs";
import { strategy, matches } from "./ownership.mjs";
import { groupFor } from "./groups.mjs";
import { migratePath, notifications } from "./migrations.mjs";

export function planRange(git, range, context) {
  const { left, right, groups } = range;
  const base = treeIndex(git, left),
    next = treeIndex(git, right),
    local = treeIndex(git, "HEAD");
  const entries = [];
  const feature = (file) => file.match(/^features\/[^/]+\//)?.[0];
  const page = (file) => file.startsWith("app/") && /\/page\.tsx?$/.test(file);
  const removedFeatures = new Set();
  let customRoutes = false;
  if (context.bootstrap) {
    for (const file of base.keys()) {
      const dir = feature(file);
      if (dir) removedFeatures.add(dir);
      if (page(file) && next.has(file) && !local.has(file)) customRoutes = true;
    }
    for (const file of local.keys()) {
      removedFeatures.delete(feature(file));
      if (page(file) && !base.has(file)) customRoutes = true;
    }
  }
  for (const file of new Set([...base.keys(), ...next.keys()])) {
    const group = groupFor(file);
    if (!groups.includes(group)) continue;
    const a = base.get(file),
      b = local.get(file),
      c = next.get(file);
    const key = (x) => x && x.mode + ":" + x.oid;
    const kind = classify(key(a), key(b), key(c));
    const migrating =
      context.migrateNotifications && notifications.paths.includes(file);
    const refreshLock =
      context.migrateNotifications &&
      context.webOnly &&
      file === "src-tauri/Cargo.lock" &&
      kind === "update" &&
      !matches(context.override.protect, "src-tauri/Cargo.toml");
    const bootstrap = migrating || refreshLock || migratePath(file, context);
    const mode = strategy(file, { ...context, bootstrap });
    if (kind === "unchanged" || kind === "identical") continue;
    if (
      mode === "local" &&
      !bootstrap &&
      !matches(context.policy.sync, file) &&
      !matches(context.previous?.sync, file)
    )
      continue;
    const row = {
      file,
      group,
      mode,
      kind,
      base: a?.oid,
      local: b?.oid,
      next: c?.oid,
    };
    let action = "patch";
    if (
      removedFeatures.has(feature(file)) ||
      matches(context.override.protect, file) ||
      (mode === "generated" && !refreshLock) ||
      kind === "customized" ||
      kind === "deleted-locally"
    )
      action = "preserve";
    else if (mode === "seed") action = b || a ? "preserve" : "seed";
    else if (migrating && mode === "local") {
      // Limit the exception to this migration. Deleted product views stay deleted.
      if (
        file.endsWith("/push-settings.tsx") &&
        !local.has("features/settings/components/settings-page.tsx")
      )
        action = "preserve";
      else if (!c || kind === "collision") action = "review";
      else if (kind === "diverged" && file.endsWith(".json"))
        action = "combine";
      // Other edits go through the isolated Git three-way merge.
    } else if (bootstrap && (mode === "local" || mode === "retired"))
      action =
        b && kind !== "update" && kind !== "remove" ? "preserve" : "patch";
    else if (
      mode === "local" ||
      (mode === "retired" && (c || kind !== "remove"))
    )
      action = "preserve";
    else if (
      mode === "manual" ||
      kind === "collision" ||
      kind === "modified-retirement" ||
      (mode === "managed" && kind === "diverged")
    )
      action = "review";
    else if (
      file.startsWith("src-tauri/capabilities/") &&
      c &&
      (!a ||
        JSON.parse(git.text(right, file)).permissions?.some(
          (p) =>
            !JSON.parse(git.text(left, file)).permissions?.some(
              (q) => JSON.stringify(q) === JSON.stringify(p),
            ),
        ))
    )
      action = "review";
    else if (
      (kind === "diverged" || (kind === "update" && file === "package.json")) &&
      (mode === "structured" ||
        file === "package.json" ||
        file === "AGENTS.md" ||
        file === ".agents/commands.md")
    )
      action = "combine";
    if (customRoutes && file === "config/views.json" && action === "patch") {
      action = "review";
      row.reason =
        "Custom pages detected. Register product routes and critical journeys, then run npm run i18n:generate.";
    }
    if (
      action !== "preserve" &&
      [a, b, c].some((x) => x && !["100644", "100755"].includes(x.mode))
    )
      throw Error("Unsupported link or submodule: " + file);
    entries.push({ ...row, action });
  }
  return entries;
}
export function planId(head, rows, targets, override) {
  return digest(JSON.stringify([head, rows, targets, override]));
}
