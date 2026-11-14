# Git in Other Environments

Source: [Pro Git, appendix A](https://git-scm.com/book/en/v2/Appendix-A:-Git-in-Other-Environments-Graphical-Interfaces).

## GUIs and IDEs

`gitk` visualizes history; `git gui` supports staging and commit workflows where
installed. Desktop clients and Visual Studio, VS Code, JetBrains IDEs, and Sublime
integrations expose subsets of Git with their own labels and defaults.

Map UI actions to Git effects before using them:

- Stage selects index content; save only changes the working file.
- Commit records a local snapshot; sync may combine pull and push.
- Discard can overwrite uncommitted content; rollback can mean restore, reset,
  or revert depending on the tool.
- Conflict resolution changes files; marking resolved stages them; completing
  integration can create a commit.

Verify the repository, branch, selected files/hunks, and remote. Inspect the actual
diff rather than trusting a preselected “all changes” checkbox. The project's
commit/push rule applies equally to UI buttons and command-line operations.
Use current product docs for exact menus; do not assume historical book screenshots
match the installed IDE. Read-only CLI inspection can confirm UI results.

## Bash, Zsh, and PowerShell

The book describes completion, branch-aware prompts, Git-aware shell integrations,
and PowerShell tooling such as posh-git. These are conveniences, not required Git
configuration. Install or edit shell profiles only when requested.

Quote revision expressions like `HEAD@{1}` and paths with spaces. Shell expansion
can alter pathspecs such as `*.ts`, carets, or braces before Git receives them.
Prefer `git --no-pager` for captured text and machine-readable porcelain output
when scripting. A prompt's branch/ahead indicator can be stale; query Git directly.

## Supplemental modern workflow: worktrees

This subsection supplements the book using the current
[git-worktree manual](https://git-scm.com/docs/git-worktree).

Linked worktrees share objects/refs but have separate checkouts, indexes, and HEADs:

```sh
git worktree list --porcelain
git worktree add -b topic path/to/new-worktree base
git worktree remove path/to/new-worktree
git worktree prune --dry-run
```

Choose a new authorized destination; `add` creates a checkout and possibly a branch.
A branch generally cannot be checked out in two worktrees simultaneously. Preserve
dirty/untracked work before removal; do not force-remove by default. Remove through
Git rather than deleting directories blindly; pruning cleans stale administrative
entries, not active work. Run commands against the intended worktree, not whichever
directory happens to be current. Do not expand beyond the project scope implicitly.
