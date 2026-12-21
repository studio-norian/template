---
name: use-template
description: "Generate a product, activate optional modules, migrate an existing app or prepare a template release."
---

# Use the Template

## Purpose and Scope

Generate a product, activate optional modules, migrate an existing app or prepare a template release.

## Responsibility

Own generation, product identity, module selection, migrations and release preparation. Delegate routine feature work to create-feature.

**Acceptance.** Verify the selected modules, identity, local changes and recorded baseline against the intended source.

## Inputs and Prerequisites

Inspect config/app.json, config/capabilities.json, package.json, template-sync.json, Git status and any .template-sync.json. Check the [command inventory](../../commands.md) for installed scripts and prerequisites.

## Reference Routing

Use [template updates](../../../docs/template-updates.md) for ownership, bootstrap or conflicts, [native](../../state/native.md) for identity and [Git](../use-git/SKILL.md) for branch operations.

For notification activation, read the [setup guide](../../../docs/notifications.md). Route sender and auth work to [use-firebase](../use-firebase/SKILL.md) and host permissions to [use-tauri2](../use-tauri2/SKILL.md).

## Workflow

Check identity in config/app.json and visual choices in config/design.json and config/brand.json. Preserve those files and optional styles/brand.css on upgrades. Validate both schemes after applying updates.

1. Identify the original starter by its starter directory and initialization script. In a derivative, locate the requested baseline before any update.
2. For creation select Clean for an empty domain or Example for Items. Set name, slug, reverse-domain identifier, language, version and local validation. Use --validation full by default or quick to skip Rust. Legacy --platforms values remain available. Preview with --dry-run. All profiles retain every build target, native source and the Tauri CLI. Web limits local checks to web tooling. SQLite needs a native target. Preview module:add, platform:add or example:remove before changing a derivative. Check the active profile with project:info and prerequisites with project:doctor.
3. Use the original checkout's interactive initializer in a new folder. Prefer a clean release tag. Verify the distribution inventory before generation. Review new files before refreshing it from the index. Inspect the result for missing or unexpected modules and check the generated README.
4. For a rename, preview the native identity plan, then apply the requested change and verify Android, Apple, Tauri and npm identity together.
5. For upgrades check the recorded baseline, status and local overrides. When crossing into v0.4.0-template from an earlier release, use the [trusted external updater](../../../docs/template-updates.md#upgrade-to-v040-template) from the product root for the entire operation. Migration 006 requires every group. Preview the plan and diff, then bind apply to the same source, target and reviewed plan ID. Inspect new and retired paths, local ownership and trusted executable changes. Apply on a clean checkout only when requested. Check the staged diff and regenerated locks. Preserve customized files and verify the new baseline.
6. If the release tag predates the requested revision, use an explicitly verified full commit with --to and the reviewed plan ID. Signed flows require tags. Use a trusted external updater for older products. Confirm the inferred language, profile, storage keys and route inventory. Inspect newlyVisible before staging.
7. Check the candidate location with template:status. Reconcile custom routes with critical journeys, regenerate locale and navigation imports, and check deployment settings. Verify any protected flows with local test data. Document what signed-out tests actually cover.
8. After migration, verify identity, brand, customized Settings, translations, Android configuration and native build entry points. Keep notification activation separate. Use `--notifications` at generation or preview `npm run module:add -- --name notifications --dry-run` before activation. Check the installed capabilities and run the offline notification tests.
9. For a source release, follow the [release procedure](../../../docs/template-updates.md#release-a-template-version). Check the staged distribution and migration fixtures. Only the original template publishes tags automatically. Verify the release job and tag after an authorized push.

## Expected Output

Give the product path, selected mode and modules, source revision, check results and conflicts. Distinguish declared targets from built packages.

## Verification and Completion

Select applicable checks from [verification rules](../../rules/verification.md).
Report actual results and any untested hosts or states.

## Failure and Recovery

Do not overwrite an existing destination. Generation removes its temporary directory on failure. Use the command output to diagnose the failed stage. If migration conflicts or validation fails, keep the previous baseline. Stage reviewed resolutions inside the isolated candidate. For required product adaptations inspect the staged diff and repeat --adapt PATH for each exact local file with --accept-reviewed. Never copy secrets, replace the baseline by hand or bypass validation. Use template:continue after review or template:abort to discard the candidate. Use template:rollback only for a committed update with unchanged affected files. Never reset an existing baseline through adoption.

## Example

For a Spanish web starter without cloud services, select Clean and es. Confirm Home and Settings, no Items route and no Firebase dependency.
