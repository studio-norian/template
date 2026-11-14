# Branches, Merge, and Rebase

Source: [Pro Git, chapter 3](https://git-scm.com/book/en/v2/Git-Branching-Branches-in-a-Nutshell).

## Branch model and lifecycle

A branch is a movable reference to a commit. HEAD normally points symbolically to
the checked-out branch; commits advance that branch. A tag normally stays fixed.
Switching updates the index and working tree, so inspect uncommitted work first.

```sh
git branch -vv
git branch --all
git branch --merged
git branch --no-merged
git switch -c topic
git switch existing-branch
git branch -m new-name
git branch -d finished-topic
```

Creating a branch does not itself create a commit. `git branch topic` does not switch;
`switch -c` does. `branch -d` checks merge status; `-D` bypasses that safeguard and
can make commits unreachable. Renaming locally does not rename a server branch.
`git switch` is a modern alternative to the book's `git checkout` examples; check
installed support and use `checkout -b`/`checkout branch` when needed.

Detached HEAD points directly to a commit. Inspecting a tag or old commit can enter
this state intentionally. To retain work, create an appropriately named branch at
the desired commit before leaving; do not reset to a guessed default branch.

## Integrate changes

From the intended destination branch:

| Operation | Effect |
| --- | --- |
| `git merge --ff-only topic` | Move branch forward only; fail if divergent. |
| `git merge topic` | Fast-forward when possible; otherwise create/prepare a merge commit. |
| `git merge --no-ff topic` | Preserve a merge boundary even if fast-forward was possible. |
| `git merge --squash topic` | Prepare combined content in index; does not record merge ancestry. |
| `git rebase base` | Replay current branch's selected commits on a new base, changing IDs. |

Choose according to project policy and the requested operation, not aesthetics alone.
`merge --no-commit` does not stop a fast-forward; if a deliberate review-before-commit
merge is required, understand the combined effect of `--no-ff --no-commit`.
Any commit-producing integration must satisfy the project's commit authorization.

## Rebase procedure

1. Inspect graph, base, commit range, and whether commits have been shared.
2. Preserve work and identify the original tip; avoid rewriting history collaborators
   may depend on without an explicit coordinated request.
3. Run the requested rebase. `git rebase --onto new-base old-base topic` moves
   topic's selected range after old-base onto new-base.
4. On conflicts, resolve the intended result, stage resolved paths, then
   `git rebase --continue`. `--skip` discards that patch; do not use it merely to
   avoid resolving a conflict. `--abort` returns to the pre-rebase state.
5. Review the new range, run checks, and inspect status. Rebase is not publication.

See [advanced merging](advanced-merging.md) for conflicts and
[undo and recovery](undo-and-recovery.md) for interactive rewriting.

## Workflows and tracking

Long-running stability branches and short-lived topic branches serve different
purposes. Do not invent a branching model for the project. Remote-tracking refs
such as `origin/main` record the last known remote state; local tracking branches
hold upstream configuration. `git switch --track origin/topic` creates a local
branch; `git branch --set-upstream-to=origin/topic topic` configures an existing one.
Neither command publishes anything. See [remotes](remotes.md).
