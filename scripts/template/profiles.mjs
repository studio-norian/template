import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { registry } from "./migrations.mjs";
export function compatibility(git, ref) {
  if (
    git.invoke(
      ["cat-file", "-e", ref + ":.template/compatibility.json"],
      undefined,
      true,
    ).status !== 0
  )
    return null;
  const c = JSON.parse(git.text(ref, ".template/compatibility.json"));
  if (
    c.schemaVersion !== 2 ||
    !Number.isInteger(c.minimumUpdaterVersion) ||
    c.minimumUpdaterVersion > 2 ||
    !Number.isInteger(c.requiresNode) ||
    typeof c.breaking !== "boolean" ||
    c.dataMigration !== false ||
    !Array.isArray(c.migrations) ||
    new Set(c.migrations).size !== c.migrations.length ||
    c.generator !== 1 ||
    c.requiresNode > Number(process.versions.node.split(".")[0]) ||
    c.migrations.some((id) => !registry.some((m) => m.id === id))
  )
    throw Error(
      "Incompatible generator, runtime or migration. Upgrade the updater or review data migration first",
    );
  return c;
}
export function render(root, git, ref, profile) {
  if (!profile) return ref;
  if (
    git.invoke(
      ["cat-file", "-e", ref + ":starter/distribution.json"],
      undefined,
      true,
    ).status !== 0
  ) {
    if (compatibility(git, ref))
      throw Error("Missing release distribution inventory");
    return ref;
  }
  const tree = execFileSync(
    process.execPath,
    [
      fileURLToPath(new URL("../project/profile-tree.mjs", import.meta.url)),
      ref,
      JSON.stringify(profile),
    ],
    { cwd: root, encoding: "utf8" },
  ).trim();
  if (!/^[a-f0-9]{40,64}$/.test(tree))
    throw Error("Cannot reconstruct profile");
  return tree;
}
