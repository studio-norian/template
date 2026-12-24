# Template State

Read when releasing the template, syncing a derived project or changing template
ownership.

## Current

- In studio-norian/template, pushes to main publish the demo under /template
  through GitHub Pages Actions and sync Home.md and Espanol.md in the wiki.
  Edit the two tour guides in docs to change their content. Other wiki files
  are maintained separately. Re-run Publish demo and wiki from main to retry.
  The publication workflow stays outside generated products.

- The source Home renders the starter/tour gallery with direct feature and
  palette buttons. The static wiki reads docs/studio-norian.md and docs/studio-norian.es.md at build time. During creation and profile reconstruction, the shared entry transformation resolves
  the route to the product Home for both Clean and Example. Tour assets stay
  outside the distribution.

- The updater can run from a private npm tarball built in a trusted source checkout. The doctor reports review and sensitive paths. Import migration writes are restricted to an owned pending candidate and require explicit review before continuation.
- Task context and task-specific verification ship with products. The evaluation harness and its fixtures stay in the source checkout.

- The product version belongs to config/app.json. The template baseline is
  read-only after initialization. The Git check accepts validated updates and rollbacks.
- In the original starter only, `project:init` creates a separate Git checkout with Clean (default) or Example, optional modules and a source baseline. The initializer validates temporary output before publishing it. An optional first feature runs through the product generator before validation and stays outside the release profile. Quick skips local Rust checks and full includes them. Module versions come from the starter package manifest. Local edits leave the baseline version unset until verified.
- Migration 006 merges the notification controls, locales and Android support into earlier products. Older updaters need the trusted external CLI for this migration. The source repository tags validated pushes to main by highest commit impact. Products omit that job.
- Notifications are optional at generation and through module:add. All hosts and build scripts remain available without a sender.
- Skill entry points and indexes remain on disk. Generated products bundle detailed references for offline lookup and validation. Every product retains all native sources and build commands regardless of its validation profile.
- Product profiles use active capabilities and local composition tools to compare equivalent shared trees. Brand overrides including styles/brand.css, product providers and Rust handlers stay local.
- `template-sync.json` owns the shared, regenerated and project-local path lists.
- Schema 2 supports product overrides, release pins per group, isolated Git candidates, structured merges, validation, tracked history and rollback. Keep existing schema 1 manifests during initial migration.
- Explicit full commit targets require a reviewed plan ID at apply. Signed workflows and adoption use tags. Legacy planning infers the Items profile and literal en/es defaults. Candidate continuation supports reviewed per-file product adaptations and records them for rollback.
- Local planning uses trusted generator code. Apply runs target checks with host access. Inspect code before accepting a release.
- Use the [migration guide](../../docs/template-updates.md#upgrade-to-v040-template) for older projects and the [release policy](../../docs/template-updates.md#release-a-template-version) for template tags.

## Verification

- On 2026-12-21, a customized v0.3.0 web-profile project migrated with its Spanish copy, Settings edits, Android identifier and Gradle customization intact. Chromium, offline notification tests and locked Cargo checks passed. The v0.2.0 upgrade fixture and the historical v0.1.0 to v0.2.0 test also passed.

## Limits

- Conflicts need explicit review. Changes to the active branch or unrelated candidate files require replanning. Custom route registration and product-specific UI changes require review.
- Native and browser checks require host prerequisites. Signing, service migrations and deployment remain separate.
