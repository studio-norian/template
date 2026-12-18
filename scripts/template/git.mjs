import { spawnSync } from "node:child_process";
export function repository(cwd) {
  function invoke(args, input, allow = false, encoding = "utf8") {
    const r = spawnSync("git", args, {
      cwd,
      input,
      encoding,
      maxBuffer: 128 * 1024 * 1024,
      env: {
        ...Object.fromEntries(
          Object.entries(process.env).filter(
            ([k]) =>
              ![
                "GIT_DIR",
                "GIT_WORK_TREE",
                "GIT_INDEX_FILE",
                "GIT_COMMON_DIR",
                "GIT_OBJECT_DIRECTORY",
                "GIT_ALTERNATE_OBJECT_DIRECTORIES",
              ].includes(k),
          ),
        ),
        GIT_TERMINAL_PROMPT: "0",
      },
    });
    if (r.error) throw r.error;
    if (!allow && r.status !== 0)
      throw Error(r.stderr || r.stdout || "Git failed");
    return r;
  }
  const git = (...args) => invoke(args).stdout.trimEnd();
  git.invoke = invoke;
  git.text = (ref, f) => invoke(["show", ref + ":" + f]).stdout;
  git.clean = () => {
    const changes = git("status", "--porcelain", "--untracked-files=all");
    if (changes)
      throw Error(
        "The worktree is not clean. Commit intended changes or use a clean checkout before syncing.\n" +
          changes.split("\n").slice(0, 12).join("\n"),
      );
  };
  return git;
}

// Compare Git's own ignore decisions without opening ignored files. Keep this
// machine-specific diagnostic out of tracked history and plan identifiers.
export function newlyVisible(git, candidate) {
  const ignored = git(
    "ls-files",
    "--others",
    "--ignored",
    "--exclude-standard",
    "--directory",
    "--no-empty-directory",
    "-z",
  );
  if (!ignored) return [];
  const result = candidate.invoke(
    ["check-ignore", "--no-index", "--stdin", "-z"],
    ignored,
    true,
  );
  if (result.status !== 0 && result.status !== 1)
    throw Error("Cannot check candidate ignore rules");
  const retained = new Set(result.stdout.split("\0"));
  return ignored.split("\0").filter((file) => file && !retained.has(file));
}
