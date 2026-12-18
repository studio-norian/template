---
name: use-template
description: "Create a derived product, customize starter options or migrate a project between releases."
---

# Use the Template

## Purpose and Scope

Create a derived product, customize starter options or migrate a project between releases.

## Responsibility

Own generation, product identity and upgrades. Delegate routine feature work to create-feature.

**Acceptance.** Verify the selected modules, identity, local changes and recorded baseline against the intended source.

## Inputs and Prerequisites

Inspect config/app.json, config/capabilities.json, package.json, template-sync.json, Git status and any .template-sync.json. Check the [command inventory](../../commands.md) for installed scripts and prerequisites.

## Reference Routing

Use [template updates](../../../docs/template-updates.md) for ownership, bootstrap or conflicts, [native](../../state/native.md) for identity and [Git](../use-git/SKILL.md) for branch operations.

## Workflow

Set the derived product identity in config/design.json and config/brand.json. Preserve those files and optional styles/brand.css on upgrades. Validate both schemes after applying updates.

1. Identify the original starter by its starter directory and initialization script. In a derivative, locate the requested baseline before any update.
2. For creation select Clean for an empty domain or Example for Items. Set name, slug, reverse-domain identifier, language, version and target platforms. Universal is the default. Web keeps inactive native sources. SQLite needs a native target. Preview module:add, platform:add or example:remove before changing a derivative. Check the active profile with project:info and prerequisites with project:doctor.
3. Use the original checkout's interactive initializer in a new folder. Prefer a clean release tag. Verify the distribution inventory before generation. Review new files before refreshing it from the index. Inspect the result for missing or unexpected modules and check the generated README.
4. For a rename, preview the native identity plan, then apply the requested change and verify Android, Apple, Tauri and npm identity together.
5. For upgrades read template:status and local overrides, then preview the exact range using template:plan and template:diff. Bind template:apply to the reviewed plan ID and group selection. Inspect new and retired paths, local ownership and trusted executable changes. Apply on a clean checkout only when requested. Check the staged diff and regenerated locks. Preserve customized files and verify the new baseline.

## Expected Output

Give the product path, selected mode and modules, source revision, check results and conflicts. Distinguish declared targets from built packages.

## Verification and Completion

Select applicable checks from [verification rules](../../rules/verification.md).
Report actual results and any untested hosts or states.

## Failure and Recovery

Do not overwrite an existing destination. If generation fails, retain the output and diagnose the stage. If migration conflicts or validation fails, keep the previous baseline. Resolve and stage only planned paths inside the isolated candidate. Use template:continue after review or template:abort to discard the candidate. Use template:rollback only for a committed update with unchanged affected files. Never reset an existing baseline through adoption.

## Example

For a Spanish web starter without cloud services, select Clean and es. Confirm Home and Settings, no Items route and no Firebase dependency.
