# Embedding Git in Applications

Source: [Pro Git, appendix B](https://git-scm.com/book/en/v2/Appendix-B:-Embedding-Git-in-your-Applications-Command-line-Git).

## Choose an integration

| Approach | Strength | Verify before adopting |
| --- | --- | --- |
| Git CLI subprocess | Canonical implementation and broad feature coverage. | Installed version, process lifecycle, credentials, parsing, concurrency. |
| libgit2 | Native C library, bindings, object/ref/index APIs, custom backends. | ABI/version, memory ownership, callbacks, feature compatibility. |
| JGit | Java implementation with plumbing and porcelain APIs. | JVM dependency/version, supported transport and repository features. |
| go-git | Go implementation with pluggable storage/filesystems. | Current compatibility matrix, supported operations, memory/disk persistence. |
| Dulwich | Python implementation with low/high-level interfaces. | Current API, authentication/transport support, behavior differences from CLI. |

Do not assume any library perfectly reproduces every installed Git feature, hook,
filter, credential helper, signing backend, or repository format. Consult current
library documentation before selecting versions or writing integrations. This skill
does not authorize adding a library to the project.

## CLI integration procedure

1. Resolve the intended repository; use explicit working directory or `git -C`.
2. Spawn Git with an argument array, not untrusted input concatenated into a shell.
3. Separate user paths from options where supported; validate revision/ref inputs.
4. Use stable formats such as `git status --porcelain=v1 -z`, `git ls-files -z`,
   and explicit `log`/`for-each-ref` formats. Parse NUL-delimited filenames rather
   than splitting by lines or spaces.
5. Capture stdout, stderr, and exit status independently. Prevent unintended pager,
   editor, or credential prompts in noninteractive workflows; expose required
   authentication to the user through the appropriate interface.
6. Serialize index/ref mutations for the same repository/worktree. On failure,
   inspect operation state before retrying or removing locks.
7. Respect the user-requested scope for commits, pushes, and other mutations,
   even when the operation is performed by a library rather than the CLI.

Some nonzero statuses are meaningful: `git diff --exit-code` returns 1 for a diff;
`git merge-base --is-ancestor` returns 1 for false; `git grep` returns 1 for no match.
Do not classify every nonzero exit as the same operational failure.

## Library integration procedure

Open the correct repository, resolve refs deliberately, manage handles/resources,
and distinguish object creation from ref movement and working-tree checkout.
Configure transport credentials through secure callbacks/storage, not strings
written to project files. Verify errors and cancellation explicitly. Test against
the CLI on meaningful fixtures: unborn/detached HEAD, conflicts, multiple worktrees,
non-ASCII and unusual filenames, and failed publication. Do not change the user's
live repository simply to probe an unfamiliar API.
