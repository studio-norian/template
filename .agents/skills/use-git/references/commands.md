# Command Catalog

Source: [Pro Git, appendix C](https://git-scm.com/book/en/v2/Appendix-C:-Git-Commands-Setup-and-Config).

This is a command-selection map, not a script to execute. Check the relevant
reference and `git <command> -h` before a mutation. Bracketed/descriptive arguments
in reference examples must be replaced with inspected values.

| Category | Commands | Local reference |
| --- | --- | --- |
| Setup/config | `config`, `help`, `--version` | [Getting started](getting-started.md), [customization](customization.md) |
| Get/create | `init`, `clone` | [Basics](basics.md), [servers](servers.md) |
| Snapshotting | `status`, `add`, `diff`, `commit`, `reset`, `rm`, `mv`; modern `restore` | [Basics](basics.md), [undo](undo-and-recovery.md) |
| Branch/merge | `branch`, `checkout`, `merge`, `mergetool`, `log`, `stash`, `tag`; modern `switch` | [Branches](branches.md), [conflicts](advanced-merging.md), [stash](staging-stash-clean.md) |
| Share/update | `fetch`, `pull`, `push`, `remote`, `archive`, `submodule` | [Remotes](remotes.md), [distributed](distributed-workflows.md), [submodules](submodules.md) |
| Inspect/compare | `show`, `log`, `diff`, `shortlog`, `describe` | [History](history-and-search.md), [tags](tags-and-signing.md) |
| Debug | `bisect`, `blame`, `grep` | [Debugging](debugging.md), [search](history-and-search.md) |
| Patch/replay | `cherry-pick`, `rebase`, `revert`, `apply` | [Undo](undo-and-recovery.md), [distributed](distributed-workflows.md) |
| Email | `am`, `format-patch`, `send-email`, `request-pull` | [Distributed](distributed-workflows.md) |
| External systems | `svn`, `p4`, bridge/import tools, `fast-import` | [Migration](migration.md) |
| Administration | `gc`, `fsck`, `reflog`, `filter-branch` (historical), `count-objects` | [Internals](internals.md), [recovery](undo-and-recovery.md) |
| Plumbing | `rev-parse`, `rev-list`, `ls-files`, `ls-tree`, `cat-file`, `hash-object`, `read-tree`, `write-tree`, `update-index`, `commit-tree`, `update-ref`, `symbolic-ref`, `show-ref`, `for-each-ref` | [Internals](internals.md), [embedding](embedding.md) |

## Effect reminders

- Inspection usually leaves working files/history unchanged; configuration, optional
  index refresh, external diff drivers, and network queries still have context-dependent
  behavior. Do not call arbitrary configured shell aliases without inspection.
- `fetch` changes local objects/tracking refs, not the server branch or current merge.
- `pull` is fetch plus integration; it can create or rewrite commits.
- `am`, `cherry-pick`, `revert`, `merge`, `rebase`, and plumbing can create commits
  without a literal `git commit` command. Apply the same authorization boundary.
- `push`, `send-email`, provider APIs, `svn dcommit`, and `p4 submit` can publish
  externally. Dry-run or preview commands are not evidence of successful publication.
- `reset --hard`, destructive restore, `clean`, branch deletion, ref rewriting,
  and pruning can remove recoverable or unrecoverable work. Know the affected layer.

Use [the current Git manuals](https://git-scm.com/docs) for flags and newer features
not covered by Pro Git. Do not assume the book is an exhaustive specification of
every command in every Git release.
