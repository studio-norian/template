---
name: use-semver
description: "Choose a semantic release, bump a product version or distinguish it from its read-only template baseline."
---

# Semantic releases

## Responsibility

Version the product against its public contract. Route template upgrades to [use-template](../use-template/SKILL.md).

**Acceptance.** Report the two versions separately. A product bump changes only application metadata. The recorded template baseline remains unchanged.

## Purpose and Scope

Apply [SemVer 2.0.0](https://semver.org/lang/es/) to a release. The product owns config/app.json. The original template repository owns its annotated release tags. A derived checkout consumes an upstream tag or commit via the updater.

## Inputs and Prerequisites

From the repository root with dependencies installed, run `npm run project:info`. Inspect changes since the last product release, its public API, persisted data, supported integrations and compatibility promises. Ask for the intended contract if the impact is ambiguous. Report an unknown baseline as unverified.

## Reference Routing

Use [release policy](../../../docs/template-updates.md#release-a-template-version) for the source checkout and [Git](../use-git/SKILL.md) for authorized publication.

## Workflow

1. Classify the highest impact. A compatible bug fix increments PATCH. Compatible functionality or deprecation increments MINOR. An incompatible public API change increments MAJOR. Reset lower fields to zero. During 0.y.z document instability and agree on the first stable 1.0.0.
2. Use three decimal integers with no leading zeroes. Prerelease identifiers sort below the associated release, numerically for numbers and lexically for other identifiers. Build metadata does not affect precedence. Native manifests here accept stable triples only. Keep prerelease identifiers and build metadata in separate release tooling.
3. Preview `npm run project:version -- --bump minor --dry-run` with major, minor or patch. For an agreed exact release use `--set 1.2.3` instead. Check the diff, then repeat without --dry-run. Never reuse a published version for different contents.
4. Never edit .template-sync.json or .template/history, create a -template tag in a product or change product versions to match upstream. Only source CI publishes template versions. The -template suffix identifies that channel and is outside product ordering.

## Verification and Completion

Run `npm run project:info`, `npm run check:tauri-config`, `npm run check:tracked-files` and the applicable [verification checks](../../rules/verification.md). Verify npm, Cargo, Tauri and Apple metadata agree and the template reference is unchanged.

## Expected Output

Give the product before and after, template baseline, compatibility rationale, migration notes and checks. Publishing requires explicit authorization.

## Failure and Recovery

Stop if identity metadata drifts or a version is already published. Correct the next release or recover the matching files together. For a missing baseline follow the reviewed adoption procedure in the update guide.

## Example

A compatible export added to product 1.4.7 yields 1.5.0. Its template can remain v0.5.0-template.
