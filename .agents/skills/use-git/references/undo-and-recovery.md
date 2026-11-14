# Undo, History Editing, and Recovery

Sources: [undoing](https://git-scm.com/book/en/v2/Git-Basics-Undoing-Things),
[rewriting](https://git-scm.com/book/en/v2/Git-Tools-Rewriting-History),
[reset](https://git-scm.com/book/en/v2/Git-Tools-Reset-Demystified),
[recovery](https://git-scm.com/book/en/v2/Git-Internals-Maintenance-and-Data-Recovery).

## Choose the correct layer

| Intent | Operation | Effect |
| --- | --- | --- |
| Unstage a path | `git restore --staged -- path` | Index from HEAD; working file remains. |
| Discard unstaged tracked edits | `git restore -- path` | Working file from index; overwrites local edits. |
| Restore a historical file | `git restore --source=revision -- path` | Working file from selected tree. |
| Move branch, retain staged content | `git reset --soft revision` | HEAD/ref changes; index and working tree remain. |
| Move branch and unstage | `git reset --mixed revision` | HEAD/ref and index change; working tree remains. |
| Move branch and discard tracked edits | `git reset --hard revision` | HEAD/ref, index, working tree replaced; obstructing untracked files may be deleted. |
| Reverse a published change | `git revert revision` | Creates a new inverse commit; preserves original history. |

`reset revision -- path` changes selected index entries, not the branch. `restore`
does not move HEAD. `checkout` combines historical branch switching and file restore
behaviors; understand which form is being used. Before the first commit, HEAD-based
operations may be unavailable. Avoid broad discard commands for a narrow request.

## Amend and interactive rebase

Amending replaces the last commit; it is not an in-place edit. `git commit --amend`
uses the current index. `--no-edit` keeps the old message, not the old content.
Ensure the user requested this replacement and that the staged changes belong to it.

For an explicitly requested rewrite of a known local range:

1. Inspect `git log --oneline base..HEAD`; save the original tip if recovery may be needed.
2. Use `git rebase -i base`; the selected commits appear oldest first.
3. `pick` retains; `reword` changes a message; `edit` pauses; `squash` combines with
   the previous commit; `fixup` combines while discarding its message; `drop` removes.
4. Reordering can create dependencies/conflicts. Removing an entry discards its
   patch from the new history; it is not a harmless formatting change.
5. To split a commit, stop with `edit`, reset mixed to its parent, stage logical
   pieces and create the authorized replacement commits, then continue.
6. Resolve/stage conflicts and use `--continue`, or `--abort` to return. Inspect
   the resulting graph and content, and run project checks.

Rewriting affects changed commits and descendants, and can invalidate signatures.
Do not use interactive commands without a supported editor/terminal or a reviewed
deterministic plan. Do not rewrite shared history merely to make it look cleaner.

The book demonstrates `filter-branch` for repository-wide rewriting. Its current
manual warns of pitfalls and recommends alternatives such as `git filter-repo`.
Treat mass rewriting as a separate migration: confirm tooling, backup, affected
refs, collaborator coordination, and verification. Do not install or run it implicitly.

## Revert and operation state

`git revert` normally creates commits and can conflict. Resolve, stage, then
`git revert --continue`, or `--abort`. `--no-commit` prepares the inverse changes
without committing them. Reverting a merge needs a consciously chosen mainline
parent (`-m`); see [advanced merging](advanced-merging.md).

Use the command matching the in-progress operation: `merge --abort`, `rebase --abort`,
`cherry-pick --abort`, `revert --abort`, or `am --abort`. Abort can be unable to
restore unrelated edits made after the operation began; preserve them first.

## Recover reachable or recently unreachable work

```sh
git reflog --all --date=iso
git log -g --oneline
git show suspected-object
git branch rescue-topic suspected-object
```

Find the original commit, inspect it, and create a rescue ref before moving the
current branch. `ORIG_HEAD` may help after reset/merge/rebase but can be overwritten
by subsequent operations; inspect rather than assume its meaning.

If reflog does not identify the object, `git fsck --full --no-reflogs` can report
unreachable/dangling objects. Inspect with `git show`/`git cat-file`; do not delete
objects or run pruning during recovery. Reflogs are local, expire, and are not
transferred by clone. Never promise recovery of untracked files or edits Git never
stored. Consult editor history or backups when the content is absent from Git.

For accidental publication of credentials, removing the current file does not
remove historical exposure. Credential revocation and any requested history cleanup
are separate operations; do not claim a reset or force-push alone eliminates copies.
