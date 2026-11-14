# Advanced Merging and Rerere

Sources: [advanced merging](https://git-scm.com/book/en/v2/Git-Tools-Advanced-Merging),
[rerere](https://git-scm.com/book/en/v2/Git-Tools-Rerere).

## Resolve the intended result

1. Inspect the current operation with `git status`.
2. List unmerged paths using `git diff --name-only --diff-filter=U` and
   `git ls-files -u`.
3. Understand both branches and the common ancestor, not just conflict markers.
4. Edit each path to the correct combined result, remove markers, and stage it.
5. Review staged diffs and run relevant checks before completing the authorized
   operation. Use its own `--continue` command where applicable.

For an unmerged path, index stages expose three versions:

```sh
git show :1:path/to/file
git show :2:path/to/file
git show :3:path/to/file
```

Stage 1 is base, 2 is ours, 3 is theirs. Add/add or delete conflicts may lack a
stage. During rebase, ours/theirs correspond to the rebasing context and can feel
reversed relative to the original branch names. Verify content before choosing a side.

`git diff --ours`, `--theirs`, and `--base` help inspect an unresolved result.
`git log --merge -p -- path` examines relevant history. `git mergetool` invokes a
configured external resolver; inspect its result rather than assuming success.
Do not blindly choose ours or theirs for every file.

## Strategy versus strategy option

- Normal merges use a three-way merge with a common ancestor. Modern default
  strategy details can differ from the book's historical `recursive` examples.
- `-Xours` or `-Xtheirs` favors one side for conflicting hunks while still merging
  nonconflicting changes. It is not a blanket branch replacement.
- `-s ours` records the other branch as merged while keeping the current tree;
  it ignores the other tree entirely. There is no symmetric built-in `-s theirs`.
- Whitespace options such as `-Xignore-space-change` can help normalization
  conflicts, but first verify they do not conceal meaningful changes.
- Subtree-style merges combine another project's tree under a directory; do not
  confuse this with a submodule that pins an independent repository commit.

## Abort or undo

`git merge --abort` attempts to restore pre-merge state. Uncommitted changes existing
before or introduced during the merge can complicate restoration. Do not substitute
`reset --hard` unless discarding those changes is explicitly intended.

If a merge is already recorded, choose between a coordinated unpublished rewrite
and a new revert commit. `git revert -m 1 MERGE_COMMIT` keeps parent 1 as the mainline
and reverses the merge's changes relative to it; verify parent order first. Reverting
content does not remove ancestry: later merges may not reintroduce the reverted
changes. A subsequent deliberate revert-of-revert may be needed.

## Reuse recorded resolutions

`rerere` records conflict preimages and resolutions for later reuse. When requested,
enable with `git config --local rerere.enabled true`. Inspect with `git rerere status`,
`git rerere diff`, and `git rerere remaining`. Review reused results and test them;
matching conflict text does not guarantee semantic correctness. `git rerere forget
-- path` can discard a bad recorded resolution for a current conflict. Avoid changing
global rerere policy or enabling automatic index updates without intent.
