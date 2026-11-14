# Interactive Staging, Stash, and Clean

Sources: [interactive staging](https://git-scm.com/book/en/v2/Git-Tools-Interactive-Staging),
[stashing and cleaning](https://git-scm.com/book/en/v2/Git-Tools-Stashing-and-Cleaning).

## Partial changes

`git add -i` provides a staging menu; `git add -p -- path` selects hunks. Review
the offered patch: stage, skip, split, or edit only the desired changes. Patch
editing changes the index, not necessarily the working file. `git reset -p` or
`git restore --staged -p` can unstage hunks. Check cached and working diffs afterward.
Do not blindly pipe default answers into an interactive command. When no interactive
terminal is available, use an explicitly constructed and checked patch or whole-file
staging only when the file's entire change belongs to the task.

## Stash workflow

Use a stash only when moving the selected local work out of the way is part of the
task. It changes the working tree and index and may include someone else's edits.

```sh
git stash push -m "Describe temporary work" -- path/to/file
git stash list
git stash show -p 'stash@{0}'
git stash apply 'stash@{0}'
```

- By default, stash records staged and unstaged tracked changes.
- `-u` also includes untracked files; `-a` includes ignored files as well.
- `--keep-index` leaves staged changes in place; `--patch` chooses hunks.
- `apply` retains the stash; `pop` applies and drops it on success.
- `apply --index` also attempts to restore the staged state and may conflict.
- Inspect and record the intended stash ID; `stash@{0}` can change after another stash.
- Verify restored content before `git stash drop 'stash@{n}'`.
- `git stash branch recovered-work 'stash@{n}'` creates a branch at the original
  base and applies it, useful when the current branch has diverged substantially.

On an apply/pop conflict, inspect status and preserve unrelated work. There is no
general `git stash --abort`. A failed pop normally retains the stash; confirm with
`stash list` before retrying or dropping anything.

## Cleaning

`git clean` deletes untracked files; Git usually cannot recover those deletions.
Preview exactly the same flags and path scope before an explicitly requested cleanup:

```sh
git clean -nd -- path/to/generated-directory
```

`-n` is dry-run, `-d` includes directories, `-f` executes removal, `-i` is interactive,
`-x` includes ignored files, and `-X` targets ignored files only. `-x` can include
local environment files, dependencies, and build outputs. Do not replace a targeted
cleanup with repository-wide `clean -fdx`. Nested Git repositories have additional
protections; bypassing them with extra force is not ordinary cleanup.
