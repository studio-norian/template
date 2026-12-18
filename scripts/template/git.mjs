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
    if (git("status", "--porcelain", "--untracked-files=all"))
      throw Error("The worktree is not clean");
  };
  return git;
}
