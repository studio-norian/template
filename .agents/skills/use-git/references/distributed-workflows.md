# Distributed Workflows and Maintenance

Source: [Pro Git, chapter 5](https://git-scm.com/book/en/v2/Distributed-Git-Distributed-Workflows).

## Match the existing collaboration model

- Centralized: contributors share a canonical repository; later pushes must
  integrate intervening work rather than overwrite it.
- Integration manager: contributors publish to their own repositories and request
  integration into the maintainer's canonical repository.
- Dictator and lieutenants: subsystem maintainers integrate contributions before
  a higher-level maintainer combines their branches.
- Private small teams, managed teams, public forks, and email-driven projects need
  different permissions and submission procedures. Read contribution instructions
  before selecting branch naming, message conventions, or integration style.

## Contributor workflow

Inspect the intended base, work in a focused topic branch, keep logical changes
reviewable, verify patches, and run applicable checks. Review `git diff --check` and
the outgoing commit range. Use commit messages that explain the actual change and
why; comply with project-specific trailers/sign-off policy if present.

Publish or send contributions only as requested. A fork is a separate repository,
not a local branch. Keep the fork's remote distinct from the canonical upstream.
Updating a topic may use merge or rebase according to its ownership and project policy.

## Patches and email

```sh
git diff --binary base..topic > change.patch
git apply --check change.patch
git format-patch -o outgoing base..topic
```

Choose new output paths; redirection can overwrite an existing file. `diff` produces
content changes; `format-patch` exports commits with authorship/messages as mail patches.
`git apply` applies a patch without creating a commit; `--index` also updates the index.
`git am` imports mail patches as commits and therefore requires commit authorization.
On `am` conflict, inspect, resolve, stage, and `am --continue`; `am --abort` restores
the pre-operation state. `--skip` discards a patch and must be deliberate.

`git send-email` sends messages and may require separate installation/configuration.
Verify recipients, content, and sending intent rather than treating email as a local
preview. `git request-pull base URL topic` generates a pull summary; it does not create
a GitHub pull request or send email by itself.

## Maintainer workflow

1. Fetch or import the contribution onto an inspection/topic branch.
2. Examine authorship, commit range, merge base, and the proposed diff.
3. Run project checks; assess whether the change matches the request.
4. Integrate through the requested merge, rebase, squash, or cherry-pick method.
   `git cherry-pick COMMIT` applies one commit as a new commit; it does not merge
   all branch ancestry. Its `--no-commit` form prepares changes without committing.
5. Verify graph, content, and final status before any separately requested publication.

## Release preparation

`git describe --tags --always` gives a history-derived label, not a guaranteed semantic
version. `git shortlog -sn base..release` summarizes contributors. `git archive
--format=tar --prefix=project/ release` exports a tree; it does not include history,
untracked artifacts, or submodule contents automatically. Inspect archive attributes
and the output destination. Tag/sign the intended commit using
[tags and signing](tags-and-signing.md); hosted releases are separate artifacts.
