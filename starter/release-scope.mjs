import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
export function fullValidation(paths) {
  return (
    !paths.length ||
    paths.some((file) => !/^(README\.md|docs\/.+\.md)$/.test(file))
  );
}
// The preceding push may have failed validation. Cover every unpublished change.
export function needsProducts(git) {
  const tag = git("tag", "--list", "v*-template", "--sort=-version:refname")
    .split("\n")
    .find((name) => /^v\d+\.\d+\.\d+-template$/.test(name));
  if (!tag) return true;
  const base = git("rev-parse", tag + "^{commit}").trim();
  if (
    !/^[a-f0-9]{40,64}$/.test(base) ||
    git("merge-base", base, "HEAD").trim() !== base
  )
    return true;
  return fullValidation(
    git("diff", "--name-only", "--no-renames", "-z", base, "HEAD")
      .split("\0")
      .filter(Boolean),
  );
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  console.log(
    "full=" +
      needsProducts((...args) =>
        execFileSync("git", args, { encoding: "utf8" }),
      ),
  );
}
