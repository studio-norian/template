# Template State

Read when releasing the template, syncing a derived project or changing template
ownership.

## Current

- In the original starter only, `project:init` creates a separate Git checkout with Clean (default) or Example, optional modules and a source baseline. The initializer validates temporary output before publishing it. Quick skips local Rust checks and full includes them. Module versions come from the starter package manifest. Local edits leave the baseline version unset until verified.
- Migration 006 merges the notification controls, locales and Android support into earlier products. Older updaters need the trusted external CLI for this migration. The source repository tags validated pushes to main by highest commit impact. Products omit that job.
- Notifications are optional at generation and through module:add. All hosts and build scripts remain available without a sender.
- Skill entry points and indexes remain on disk. Generated products bundle detailed references for offline lookup and validation. Every product retains all native sources and build commands regardless of its validation profile.
- Product profiles use active capabilities and local composition tools to compare equivalent shared trees. Brand overrides including optional styles/brand.css, product providers and Rust handlers stay local.
- `template-sync.json` owns the shared, regenerated and project-local path lists.
- Schema 2 supports product overrides, release pins per group, isolated Git candidates, structured merges, validation, tracked history and rollback. Keep existing schema 1 manifests during initial migration.
- Explicit full commit targets require a reviewed plan ID at apply. Signed workflows and adoption use tags. Legacy planning infers the Items profile and literal en/es defaults. Candidate continuation supports reviewed per-file product adaptations and records them for rollback.
- Local planning uses trusted generator code. Apply runs target checks with host access. Inspect code before accepting a release.
- The `v0.2.0-template` release introduced the sync
  tooling, UI/UX agent guidance, runtime audit/calibration tooling and shared UI
  foundation (`docs/ui-patterns.md`, `docs/content-and-ux.md`,
  `docs/design-style.md`, `styles/theme.ts`, `styles/style-profiles.ts`,
  `app/global-error.tsx`, `app/global-error.style.ts`).
- Projects upgrading from `v0.1.0-template` need the one-time external bootstrap
  documented in [template updates](../../docs/template-updates.md#upgrading-from-v010-template).
- The workflow is documented in [template updates](../../docs/template-updates.md).

## Limits

- Conflicts need explicit review. Changes to the active branch or unrelated candidate files require replanning. Custom route registration and product-specific UI changes require review.
- Native and browser checks require host prerequisites. Signing, service migrations and deployment remain separate.
