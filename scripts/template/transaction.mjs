import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";
import { repository } from "./git.mjs";
import { merge } from "./merge.mjs";
import { readJSON, writeJSON } from "./state.mjs";
import { safe } from "./ownership.mjs";
export function workspace(root) {
  const git = repository(root);
  const dir = path.join(
    git("rev-parse", "--absolute-git-dir"),
    "template-update",
  );
  // Vite ignores any source below .git. Keep only a pointer and review data there.
  const prefix = path.join(fs.realpathSync(os.tmpdir()), "template-candidate-");
  const location = path.join(dir, "candidate");
  let sandbox = fs.existsSync(location) ? fs.realpathSync(location) : null;
  if (
    sandbox &&
    (!sandbox.startsWith(prefix) ||
      !/^\w{6}$/.test(sandbox.slice(prefix.length)))
  )
    throw Error("Invalid candidate path");
  const pending = () => readJSON(dir, "pending.json", null);
  const marker = path.join(dir, "owned");
  const owned = () =>
    fs.existsSync(marker) &&
    fs.readFileSync(marker, "utf8") === (sandbox ?? fs.readlinkSync(location));
  function create() {
    if (fs.existsSync(dir))
      throw Error("Pending update. Use template:continue or template:abort");
    fs.mkdirSync(dir);
    try {
      sandbox = fs.mkdtempSync(prefix);
      fs.symlinkSync(sandbox, location, "junction");
      fs.writeFileSync(marker, sandbox);
      git(
        "clone",
        "--quiet",
        "--shared",
        "--no-checkout",
        "--template=",
        "--",
        root,
        sandbox,
      );
      const scratch = repository(sandbox);
      scratch("checkout", "--quiet", "--detach", git("rev-parse", "HEAD"));
      return scratch;
    } catch (e) {
      clear();
      throw e;
    }
  }
  function clear() {
    if (sandbox) fs.rmSync(sandbox, { recursive: true, force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
  function save(data) {
    writeJSON(dir, "next.json", data);
    fs.renameSync(path.join(dir, "next.json"), path.join(dir, "pending.json"));
  }
  return {
    dir,
    get sandbox() {
      return sandbox;
    },
    pending,
    owned,
    create,
    clear,
    save,
  };
}
export function patchFor(git, left, right, files) {
  let patch = "";
  for (let i = 0; i < files.length; i += 100)
    patch += git.invoke([
      "diff",
      "--binary",
      "--full-index",
      "--no-renames",
      "--no-ext-diff",
      "--no-textconv",
      left,
      right,
      "--",
      ...files.slice(i, i + 100).map((f) => ":(literal)" + f),
    ]).stdout;
  return patch;
}
export function put(root, file, data) {
  if (!safe(file)) throw Error("Unsafe file " + file);
  const target = path.join(root, file);
  for (let parent = target; parent !== root; parent = path.dirname(parent))
    if (fs.lstatSync(parent, { throwIfNoEntry: false })?.isSymbolicLink())
      throw Error("Symlink in candidate path " + file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, data);
}
export function simulate(git, tx, range, entries) {
  const repo = repository(tx.sandbox);
  const { left, right } = range;
  const files = [];
  for (const row of entries) {
    const { file } = row;
    if (row.action === "combine") {
      try {
        const retained = [];
        const value = merge(
          file,
          git.text(left, file),
          git.text("HEAD", file),
          git.text(right, file),
          (key) => retained.push(key),
        );
        const data =
          file.endsWith(".json") && file !== "package.json"
            ? execFileSync(
                process.execPath,
                [
                  "--input-type=module",
                  "-e",
                  'import {format} from "prettier";import {readFileSync} from "node:fs";process.stdout.write(await format(readFileSync(0,"utf8"),{filepath:process.argv[1]}))',
                  file,
                ],
                {
                  input: value,
                  cwd: fileURLToPath(new URL("../../", import.meta.url)),
                },
              )
            : value;
        put(tx.sandbox, file, data);
        repo("add", "--", file);
        if (retained.length) {
          row.action = "review";
          row.reason =
            "Partial merge. Kept product choices for " + retained.join(", ");
          row.retained = retained;
        }
      } catch (e) {
        row.action = "review";
        row.reason = e.message;
      }
    } else if (["patch", "seed"].includes(row.action)) files.push(file);
  }
  const patch = patchFor(git, left, right, files);
  if (!patch) return;
  const result = repo.invoke(
    ["apply", "--3way", "--whitespace=nowarn"],
    patch,
    true,
  );
  if (result.status !== 0) {
    const conflicts = repo("diff", "--name-only", "--diff-filter=U", "-z")
      .split("\0")
      .filter(Boolean);
    if (!conflicts.length) throw Error(result.stderr);
    for (const row of entries)
      if (conflicts.includes(row.file)) row.action = "conflict";
  }
}
export function materialize(root, tx, head) {
  const git = repository(root),
    candidate = repository(tx.sandbox);
  git.clean();
  if (git("rev-parse", "HEAD") !== head)
    throw Error("Product changed during update");
  const patch = candidate.invoke([
    "diff",
    "--cached",
    "--no-renames",
    "--binary",
    "--full-index",
    "--no-ext-diff",
    "--no-textconv",
    head,
  ]).stdout;
  if (!patch) return;
  for (const file of candidate(
    "diff",
    "--cached",
    "--diff-filter=A",
    "--name-only",
    "-z",
  )
    .split("\0")
    .filter(Boolean)) {
    if (fs.lstatSync(path.join(root, file), { throwIfNoEntry: false }))
      throw Error("Existing ignored file " + file);
  }
  git.invoke(["apply", "--check", "--index", "--whitespace=nowarn"], patch);
  git.invoke(["apply", "--index", "--whitespace=nowarn"], patch);
}
