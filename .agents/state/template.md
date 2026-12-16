# Template State

Read when releasing the template, syncing a derived project or changing template
ownership.

## Current

- `template-sync.json` owns the shared, regenerated and project-local path lists.
- `npm run template:sync` fetches `vX.Y.Z-template` tags into
  `refs/template-sync/tags/`, previews or applies a scoped 3-way patch, and
  writes/stages `.template-sync.json`; it never commits or pushes.
- The latest published template tag is `v0.2.0-template`; it publishes the sync
  tooling, UI/UX agent guidance, runtime audit/calibration tooling and shared UI
  foundation (`docs/ui-patterns.md`, `docs/content-and-ux.md`,
  `docs/design-style.md`, `styles/theme.ts`, `styles/style-profiles.ts`,
  `app/global-error.tsx`, `app/global-error.style.ts`).
- Projects upgrading from `v0.1.0-template` need the one-time bootstrap commit
  documented in [template updates](../../docs/template-updates.md#upgrading-from-v010-template).
- The workflow is documented in [template updates](../../docs/template-updates.md).

## Limits

- Conflicts are resolved manually; there is no automatic merge or PR creation.
- Native identity, icons, signing, Firebase, product code and lockfiles are not
  patched. Lockfiles are regenerated locally.
- The command needs Git, network/SSH access to the template repository and a clean
  worktree for `--apply`.
- The target release's manifest controls the current sync and is included in the
  patch; the command validates its paths before applying.
- The synced design-system lint may require derived projects to migrate custom
  inline styles or raw style values into imported `*.style` modules before
  `npm run check:all` passes.
