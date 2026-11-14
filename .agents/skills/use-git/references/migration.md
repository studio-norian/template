# Other Version-Control Systems and Migration

Sources: [Git as a client](https://git-scm.com/book/en/v2/Git-and-Other-Systems-Git-as-a-Client),
[migration](https://git-scm.com/book/en/v2/Git-and-Other-Systems-Migrating-to-Git).

## Bridge versus one-time migration

A bridge continues exchanging changes with the original VCS; a migration establishes
Git as the future source of truth. Decide which is required before converting refs
or removing bridge metadata. Additional bridge tools may not be installed.

## Subversion

`git svn clone URL -T trunk -b branches -t tags` maps explicit SVN layouts; `-s`
assumes the standard layout. Inspect the actual SVN paths first. `git svn fetch`
downloads SVN history; `git svn rebase` synchronizes local work; `git svn dcommit`
submits commits to SVN and is an external publication/commit operation.

Maintain linear, bridge-compatible work rather than pushing rewritten histories
back to SVN or maintaining conflicting parallel Git/SVN integration paths. SVN
revision numbers, branch directories, merge semantics, and Git commit identities
are not interchangeable.

For one-time import, map SVN authors to confirmed names/emails, convert imported
branch/tag refs intentionally, and retain metadata if continued SVN synchronization
is required. `--no-metadata` is inappropriate for an ongoing bridge.

## Mercurial and Perforce

Mercurial interoperability can use bridge/import tools; named branches, bookmarks,
and tags need explicit mapping to Git refs. The book discusses `hg-git`-style
interop and fast-export conversion. Verify current tool compatibility and licensing
before choosing or installing it.

Perforce bridges (`git p4`) map depot paths and changelists into Git. Inspect depot
views, branch detection, author mapping, large/binary files, and submit permissions.
`git p4 submit` is a publication operation, not a local conversion preview.
Do not assume every Git merge maps cleanly back into a centralized changelist model.

## Migration procedure

1. Inventory repositories, users, branches, tags, timestamps, encodings, file modes,
   large files, access policies, and links to external issue/review systems.
2. Preserve the original source and perform a trial import into a separate destination.
3. Select the importer and explicit author/ref mappings; document transformation
   rules that cannot be inferred from the output alone.
4. Run conversion and retain mapping/error reports outside production history as
   appropriate. Do not publish intermediate imports as the canonical repository.
5. Compare representative release trees, branch tips, tags, authors, dates, and
   permissions; run repository integrity and project checks. Commit counts alone
   are insufficient because conversion can legitimately reshape history.
6. Agree on cutover/freeze, final synchronization, and rollback procedure before
   publication or decommissioning the original service.

## Custom importers

`git fast-import` consumes a stream describing blobs, commits, marks, refs, and
file operations; `fast-export` emits Git history in a related exchange format.
Preserve parent relationships, escaping, encodings, executable bits, and tags.
Use the current format manual and small fixtures before a full import. Do not
create synthetic authorship, collapse branches, or discard unsupported data silently.
