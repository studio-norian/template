# History, Revisions, and Search

Sources: [history](https://git-scm.com/book/en/v2/Git-Basics-Viewing-the-Commit-History),
[revision selection](https://git-scm.com/book/en/v2/Git-Tools-Revision-Selection),
[searching](https://git-scm.com/book/en/v2/Git-Tools-Searching).

## Select useful history

```sh
git log --oneline --decorate --graph --all -n 30
git log -p -n 5 -- path/to/file
git log --stat --since="2026-01-01" --author="Name"
git log --grep="message text" --all
git log --follow -- path/to/file
git show --stat --oneline HEAD
git show HEAD:path/to/file
```

Use `--` to separate revisions/options from paths. `--follow` follows one file
across detected renames; history simplification and rename detection can affect
results. `--first-parent` is useful for integration history; `--all` includes local
refs, not unknown server refs. Author filters concern recorded identity, not proof
of who performed an action.

## Revision expressions

| Expression | Meaning |
| --- | --- |
| `HEAD` | Current commit; may be absent on an unborn branch. |
| `branch`, `tag`, unambiguous abbreviated object ID | Named or abbreviated object. |
| `HEAD^`, `HEAD^1` | First parent. |
| `HEAD^2` | Second parent of a merge, not two steps back. |
| `HEAD~3` | Three first-parent steps. |
| `HEAD@{2}` | Earlier local reflog position. |
| `branch@{yesterday}` | Local reflog state at a time, if retained. |
| `@{upstream}` | Configured upstream; may not exist. |
| `tag^{commit}` | Peel and require a commit. |
| `revision:path/to/file` | Object at a path in a tree. |

Quote expressions containing braces, carets, wildcards, or shell-sensitive characters.
Do not assume all object IDs are 40-character SHA-1 strings in modern repositories.
Resolve ambiguous input with `git rev-parse --verify '<ref>^{commit}'`.

## Ranges are command-dependent

- `git log A..B`: commits reachable from B but not A.
- `git log A...B`: symmetric difference, excluding common ancestry.
- `git log --left-right A...B`: identify each side of divergence.
- `git rev-list --left-right --count A...B`: count left-only/right-only commits.
- `git diff A B` (also `A..B`): compare endpoint trees, not a commit range.
- `git diff A...B`: compare merge base of A/B with B; direction matters.

For a proposed contribution, inspect both `git log base..topic` and
`git diff base...topic`. A remote-tracking base may be stale until fetched.

## Search contents and changes

```sh
git grep -n -e "symbol" -- '*.ts'
git grep --cached -n -e "symbol"
git grep -n -e "symbol" HEAD -- path/to/directory
git log -S"literal text" --oneline -- path/to/file
git log -G"pattern" -p -- path/to/file
git log -L 10,40:path/to/file
```

`git grep` normally searches tracked working files; use a tree or `--cached` for
historical/index content. `-S` finds changes in occurrence counts; `-G` finds changed
lines matching a regex. `-L` traces line ranges or recognized functions. Combine
these with `show` and [debugging](debugging.md), not guesses based solely on blame.
