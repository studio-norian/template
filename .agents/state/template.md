# Template State

Read when releasing the template, syncing a derived project or changing template
ownership.

## Current

- `template-sync.json` owns the shared, regenerated and project-local path lists.
- `npm run template:sync` fetches `vX.Y.Z-template` tags into
  `refs/template-sync/tags/`, previews or applies a scoped 3-way patch, and
  writes/stages `.template-sync.json`; it never commits or pushes.
- The latest published template tag is `v0.1.0-template`. The sync tooling is not
  in a published tag yet; release it as the next `vX.Y.Z-template` tag.
- The workflow is documented in [template updates](../../docs/template-updates.md).

## Limits

- Conflicts are resolved manually; there is no automatic merge or PR creation.
- Native identity, icons, signing, Firebase, product code and lockfiles are not
  patched. Lockfiles are regenerated locally.
- The command needs Git, network/SSH access to the template repository and a clean
  worktree for `--apply`.
- The target release's manifest controls the current sync and is included in the
  patch; the command validates its paths before applying.
