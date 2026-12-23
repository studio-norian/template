---
name: use-template
description: "Generate a product, activate optional modules, migrate an existing app or prepare a template release."
---

# Use the Template

## Responsibility

Own product creation, identity, optional modules and updates. Hand off application behavior to [create-feature](../create-feature/SKILL.md).

**Acceptance.** Verify the requested capabilities, working entry route and recorded baseline. Preserve product changes during upgrades.

## Purpose and Scope

Choose one workflow below. Keep the starter free of product-specific code.

## Inputs and Prerequisites

Check the [command inventory](../../commands.md). Only a source checkout with starter/project-init.mjs generates projects. In an existing product inspect config/app.json and config/capabilities.json.

## Reference Routing

- [Update guide](../../../docs/template-updates.md) for upgrades, conflicts and releases.
- [Native state](../../state/native.md) for identity or platform changes.
- [Notification setup](../../../docs/notifications.md) for delivery and permissions.

## Workflow

### New product

1. Choose a new folder, name and language. Prefer a clean release tag. Use Clean by default, Example only for the Items demo and optional services on request. For a new UI, choose a [visual direction](../design-direction/SKILL.md) and pass `--profile ID` or set `config/design.json` after generation.
2. Interactive setup defaults to quick, which runs check:all for web without requiring Chromium. Use check:quick for daily iteration. With flags, use the example below for web or omit --validation quick for full native checks. Include --feature only for a navigable list of names with local storage. For a single workspace such as a booking agenda, use Clean and replace Home via [create-feature](../create-feature/SKILL.md). Add another route only if users need a separate destination.
3. Inspect the generated README and config/views.json. The initializer already installed dependencies, hooks and ran check:all. Recheck after edits. Replace provisional identifiers before publishing.

### Existing product

1. Inspect project:info. Preview project:configure or module:add with --dry-run. Use the [theme contract](../../../docs/design-style.md#product-theme) for custom palettes. Verify identity and enabled modules after applying.
2. For upgrades, check Git status, .template-sync.json and overrides. Follow the update guide for a trusted updater, reviewed plan, candidate and rollback. Review routes, brands, translations and native settings. Keep custom features product-owned. Check template:status for retained script and index choices. Resolve changes.unresolved and inspect changes.unexpected. Review each changes.adaptable path before passing --adapt. Verify product routes have no starter/tour imports.

### Source release

Follow the release procedure in the update guide. Check the distribution against the reviewed index and run profile and historical migration tests before publication.

## Expected Output

Report the product path, startup command, first route, enabled options and verification gaps.

## Verification and Completion

Apply [verification rules](../../rules/verification.md). Confirm successful submission, invalid input and reload when using local records. Distinguish configured targets from verified builds.

## Failure and Recovery

Never overwrite a destination or reset a baseline. Inspect the first failing check. Resolve a pending update in its candidate or abort it before retrying.

## Example

In the starter checkout, pass `--name Agenda --language es --validation quick --feature contacts --title-en Contacts --title-es Contactos` to the initializer to create ../agenda with /contacts. Use fictional data.
