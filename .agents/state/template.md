# Template State

Read when releasing the template, syncing a derived project or changing template
ownership.

## Current

- In the original starter only, `project:init` creates a separate Git checkout with Clean (default) or Example, optional modules and a source baseline. Local edits leave the baseline version unset until verified.
- Product profiles use active capabilities and local composition tools to compare equivalent shared trees. Brand overrides including optional styles/brand.css, product providers and Rust handlers stay local.
- `template-sync.json` owns the shared, regenerated and project-local path lists.
- Schema 2 supports product overrides, release pins per group, isolated Git candidates, structured merges, validation, tracked history and rollback. Keep existing schema 1 manifests during initial migration.
- Local planning uses trusted generator code. Apply runs target checks with host access. Inspect code before accepting a release.
- The latest published template tag is `v0.2.0-template`; it publishes the sync
  tooling, UI/UX agent guidance, runtime audit/calibration tooling and shared UI
  foundation (`docs/ui-patterns.md`, `docs/content-and-ux.md`,
  `docs/design-style.md`, `styles/theme.ts`, `styles/style-profiles.ts`,
  `app/global-error.tsx`, `app/global-error.style.ts`).
- Projects upgrading from `v0.1.0-template` need the one-time external bootstrap
  documented in [template updates](../../docs/template-updates.md#upgrading-from-v010-template).
- The workflow is documented in [template updates](../../docs/template-updates.md).

## Limits

- Conflicts need explicit review. Changes to the active branch or unrelated candidate files require replanning.
- Native and browser checks require host prerequisites. Signing, service migrations and deployment remain separate.
