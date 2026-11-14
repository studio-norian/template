# Remotes, Fetch, Pull, and Push

Sources: [working with remotes](https://git-scm.com/book/en/v2/Git-Basics-Working-with-Remotes),
[remote branches](https://git-scm.com/book/en/v2/Git-Branching-Remote-Branches),
[refspecs](https://git-scm.com/book/en/v2/Git-Internals-The-Refspec).

## Inspect and configure

```sh
git remote -v
git remote get-url --all origin
git remote get-url --push --all origin
git branch -vv
git remote show -n origin
git ls-remote --symref origin HEAD
```

The first commands read local configuration. `ls-remote` queries the server;
`remote show` without `-n` can also contact it. Fetch and push URLs may differ.
`origin` is a convention, not a privileged remote. Never assume its destination.

When requested: `remote add name URL`, `remote set-url name URL`, `remote rename
old new`, and `remote remove name` change local configuration. Removing a remote
removes associated tracking information, not the server repository.

## Fetch versus pull

- `git fetch remote` obtains objects and updates configured tracking refs; it does
  not merge into the working branch. `FETCH_HEAD` records fetched tips.
- `git fetch --prune remote` removes stale tracking refs according to refspecs;
  inspect unusual refspecs and tag pruning settings before pruning.
- `git pull` fetches and integrates. Integration strategy depends on options and
  configuration; do not rely on an assumed default.
- `git pull --ff-only remote branch` refuses divergence.
- `git pull --rebase remote branch` rewrites local commits; a merge-based pull may
  create a merge commit. Both need the relevant explicit instruction.

For clarity, fetch first, inspect `git log --left-right --graph HEAD...remote/branch`,
then perform the requested integration. Shallow history may hide the merge base.

## Publish only the intended refs

For an authorized push, inspect status, destination URL, branch, and outgoing range.
Use explicit mappings when ambiguity matters:

```sh
git push --dry-run origin HEAD:refs/heads/topic
git push origin HEAD:refs/heads/topic
git ls-remote origin refs/heads/topic
```

Dry-run is a prediction, not proof of publication or a guarantee against races.
`git push -u origin topic` also sets upstream configuration. `--all`, `--tags`, and
especially `--mirror` publish broader sets of refs; do not use them as defaults.
`git push origin --delete topic` deletes a remote branch and needs that intent.

## Rejection and controlled replacement

On non-fast-forward rejection, fetch and inspect divergence. Do not force as a
retry strategy. If history replacement is explicitly requested and coordinated,
capture the destination object ID and use an explicit lease:

```sh
git push --force-with-lease=refs/heads/topic:EXPECTED_OID origin HEAD:refs/heads/topic
```

Replace `EXPECTED_OID` with the inspected server value. A lease rejects a changed
destination, but does not make an incorrect rewrite correct. Implicit leases can
be weakened by background fetches updating tracking refs. Do not repeatedly refresh
the expected ID to override someone else's intervening changes.

## Refspecs

`[+]<source>:<destination>` maps refs. Fetch commonly uses
`+refs/heads/*:refs/remotes/origin/*`; push maps local sources to remote destinations.
Leading `+` permits non-fast-forward updates; an empty push source deletes the
destination. A branch refspec is different from a pathspec used to select files.

## Diagnose other failures

- Authentication/403: check transport, credential identity, URL, and repository
  permissions; do not embed tokens into commands or change access settings blindly.
- Protected branch or hook rejection: follow the repository's contribution process.
- Missing upstream: inspect the intended remote branch before configuring it.
- Missing ref: distinguish local branch absence, unborn HEAD, typo, and server state.
- Network/host-key failure: diagnose connectivity and identity verification; do not
  disable TLS or SSH host verification as a routine workaround.
