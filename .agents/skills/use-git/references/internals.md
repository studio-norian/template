# Git Internals

Source: [Pro Git, chapter 10](https://git-scm.com/book/en/v2/Git-Internals-Plumbing-and-Porcelain).

## Porcelain, plumbing, and storage

Porcelain commands serve user workflows; plumbing commands expose object/ref/index
operations for inspection and tooling. Prefer porcelain for normal changes, and
use plumbing with explicit invariants when building automation.

Git stores blobs (file content), trees (names/modes and object references), commits
(tree, parents, authorship, message), and annotated tags. Objects are immutable and
content-addressed. A blob does not store its filename; the tree does. Commits form
a directed acyclic graph via parent links.

```sh
git cat-file -t HEAD
git cat-file -p HEAD
git ls-tree -r HEAD
git ls-files --stage
git rev-parse --git-dir
git rev-parse --git-common-dir
```

The book explains SHA-1 storage and zlib-compressed loose objects. Modern repositories
can use other object formats; inspect rather than hard-code hash length or disk layout.
`.git` may be a pointer file and refs may be packed or use another backend; do not
edit internal files directly.

## Object and index plumbing

- `hash-object` calculates an object's identity; `-w` writes it to the database.
- `cat-file` inspects type, size, or content; batch modes help automate large queries.
- `update-index` modifies index entries; `read-tree` loads trees into the index;
  options can also affect the working tree.
- `write-tree` materializes the index as a tree object.
- `commit-tree` creates a commit object but does not automatically advance a branch;
  it still creates a commit and must respect project authorization.
- `update-ref` updates refs with locking and can check the expected old value.
  Prefer it to writing directly into `.git/refs`.

The index can contain conflict stages, not just one clean snapshot. Object existence
does not mean a commit is reachable from a branch or included in a push.

## References and packfiles

`refs/heads/` holds local branch names, `refs/tags/` tags, and `refs/remotes/` tracking
refs. HEAD is usually symbolic but can be detached. Inspect with `show-ref`,
`for-each-ref`, and `symbolic-ref -q HEAD`; packed refs are a storage optimization.

Loose objects can be repacked into packfiles with delta compression and indexes.
Delta storage does not change Git's snapshot semantics. `git count-objects -vH`
reports storage statistics; `git verify-pack -v path/to/pack.idx` inspects a pack.
Do not edit or delete individual pack files to reduce repository size.

## Transfer

Refspecs map source/destination refs; see [remotes](remotes.md). Smart transport
negotiates refs, capabilities, and existing objects, then transfers needed packed
objects. Fetch involves upload-pack; push involves receive-pack and server checks.
Dumb HTTP retrieves static objects/server information without equivalent negotiation.
Transport success, object receipt, ref acceptance, and working-tree integration
are separate stages; diagnose which failed.

## Maintenance and recovery

Git can run maintenance automatically. `git gc --auto` evaluates whether housekeeping
is needed; do not treat the book's historical thresholds as fixed current behavior.
Maintenance can expire reflogs and remove unreachable objects according to policy.
Avoid manual prune/reflog expiration during recovery or concurrent writes.

`git fsck --full` checks object connectivity/integrity; dangling objects are not
automatically corruption. Reflog, rescue refs, and object inspection are covered in
[undo and recovery](undo-and-recovery.md). Removing a large historical object requires
making it unreachable from all relevant refs and considering retention; deleting a
working file alone does not shrink its history.

## Environment

| Variables | Purpose / caution |
| --- | --- |
| `GIT_DIR`, `GIT_WORK_TREE`, `GIT_INDEX_FILE` | Redirect repository/worktree/index; inherited values can target the wrong state. |
| `GIT_OBJECT_DIRECTORY`, `GIT_ALTERNATE_OBJECT_DIRECTORIES` | Object storage/alternates; copying a repo may not copy external objects. |
| `HOME`, `GIT_CONFIG_NOSYSTEM` | Configuration discovery; avoid accidental identity/policy changes. |
| `GIT_AUTHOR_*`, `GIT_COMMITTER_*` | Override commit metadata; never invent identity or dates. |
| `GIT_EDITOR`, `GIT_SEQUENCE_EDITOR`, `GIT_PAGER` | Editing and output behavior. |
| `GIT_SSH`, `GIT_SSH_COMMAND`, `GIT_ASKPASS` | Transport/authentication helpers. |
| `GIT_TRACE`, `GIT_TRACE_PACKET`, `GIT_TRACE_PERFORMANCE` | Diagnostics; output can contain sensitive paths/protocol data. |
| `GIT_LITERAL_PATHSPECS`, `GIT_GLOB_PATHSPECS`, `GIT_NOGLOB_PATHSPECS`, `GIT_ICASE_PATHSPECS` | Path matching behavior. |

Git is not restricted to Bash despite historical wording in the book. Match syntax
to the actual shell, prefer process arguments over interpolated shell strings, and
avoid disabling certificate verification to bypass network errors.
