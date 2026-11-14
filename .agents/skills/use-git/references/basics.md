# Repository Basics

Sources: [repository creation](https://git-scm.com/book/en/v2/Git-Basics-Getting-a-Git-Repository),
[recording changes](https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository),
[undoing things](https://git-scm.com/book/en/v2/Git-Basics-Undoing-Things).

## Create or clone

Use `git init` in the intended directory only when initialization is requested.
Use `git clone <url> <destination>` for an existing remote; cloning normally configures
`origin`, remote-tracking refs, and an initial checkout. Clone into a new location,
not over unrelated files. `--bare` creates a repository without a working tree.
Shallow or partial clones omit history or objects; choose them deliberately.

An initialized repository can have an unborn branch: no HEAD commit exists yet.
`git log` and HEAD-based restore/reset commands can fail normally in that state.
Use status and staged diff to inspect an initial snapshot.

## Inspect the three states

```sh
git status --short --branch
git diff -- path/to/file
git diff --cached -- path/to/file
git diff HEAD -- path/to/file
git ls-files --others --exclude-standard
```

Plain diff compares working tree with index; cached/staged diff compares index with
HEAD; `diff HEAD` compares tracked working content with HEAD. None automatically
shows the contents of new untracked files. Read them separately. Short status uses
the first column for index changes, second for working-tree changes; `??` is untracked,
`A` added, `M` modified, `D` deleted, and unmerged combinations indicate conflicts.

## Ignore rules

`.gitignore` affects untracked paths, not already tracked files. Blank lines and `#`
comments are ignored; globs match paths; `/` anchors to the ignore file's directory;
trailing `/` matches directories; `!` negates a rule. Re-including a file inside an
excluded directory requires making its parents traversable. Nested ignore files
apply below their location. `.git/info/exclude` is local; `core.excludesFile` can
hold user-wide patterns. Diagnose with `git check-ignore -v -- path/to/file`.

## Stage and commit only the requested content

1. Inspect current staged work before adding anything.
2. Select paths or hunks using `git add -- path/to/file` or `git add -p -- path/to/file`.
3. Reinspect `git diff --cached` and `git diff --cached --check`.
4. Run the applicable project checks. If unrelated staged changes would enter the
   commit, stop and resolve the intended scope rather than silently including them.
5. When commit creation is authorized, use `git commit -m "Describe the change"`.
6. Verify the resulting commit and remaining status.

Staging captures the file at that moment. Later edits remain unstaged until added
again. `git commit -a` includes tracked modifications/deletions but not untracked
files; it can sweep unrelated changes into a commit. Prefer explicit staging.
Commit messages should explain the actual change and rationale, following existing
project conventions; do not impose a new message scheme without a requirement.

## Move, remove, unstage

- `git mv -- old-path new-path` updates files and index. Git ultimately infers
  renames from snapshots rather than storing a permanent rename instruction.
- `git rm -- path` stages deletion and removes the working file.
- `git rm --cached -- path` removes the tracked index entry but keeps the local
  file; review consequences for other clones before committing it.
- `git restore --staged -- path` unstages against HEAD without discarding working
  content. Before the first commit, `git rm --cached -- path` can unstage a new file.
- `git restore -- path` replaces working content from the index and discards local
  unstaged changes: it is not the same operation as unstaging.

See [undo and recovery](undo-and-recovery.md) before changing recorded history.
