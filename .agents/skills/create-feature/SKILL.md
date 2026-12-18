---
name: create-feature
description: "Build a vertical product feature spanning routes, data, UI and tests."
---

# Create a Feature

## Purpose and Scope

Build a vertical product feature spanning routes, data, UI and tests.

## Responsibility

Coordinate a feature across layers. For an isolated label, schema or style change use its specific owner.

**Acceptance.** Demonstrate the primary journey and one meaningful failure or recovery path.

## Inputs and Prerequisites

Identify the actor, action, data lifetime, permissions, target devices, existing feature conventions and the meaning of done. Inspect config/views.json, config/languages.ts and [application state](../../state/app.md).

## Reference Routing

Use [design](../design-ui-ux/SKILL.md) for views, [persistence](../use-data-persistence/SKILL.md) for durable records, [forms](../use-react-hook-form/SKILL.md) for drafts, [Zod](../use-zod/SKILL.md) for parsing and [i18next](../use-i18next/SKILL.md) for messages.

## Workflow

Name a page pattern, primary task, recovery and mobile alternative before scaffolding. Review the generated structure with [design-ui-ux](../design-ui-ux/SKILL.md).

1. Trace an existing adjacent route. Define the smallest complete user action. Use a domain name and keep private components, contracts and tests in features/<domain>/.
2. Add only needed layers. Model stable IDs, validation and ownership. Keep form drafts, preferences and async records separate. Validate external data at the boundary.
3. Preview `npm run feature:add -- --name customers --dry-run` with the requested route, navigation, form and persistence options. Inspect collisions before writing. Publish only stable symbols from public.ts. Register each route and journey in config/views.json and run `npm run i18n:generate` after changing message groups. Replace generated sample labels and tests with product behavior.
4. Reuse shared UI and theme roles. Cover pending, empty, denied, invalid, failed and completed states as applicable. Retain input on recoverable failure.
5. Add local testing/ cases for the domain invariant and one critical browser journey per new view. Extend existing journeys for changes to existing views. Verify reload and direct access.

## Expected Output

Return a working slice, the files and contracts changed, and evidence for success, validation and recovery.

## Verification and Completion

Select applicable checks from [verification rules](../../rules/verification.md).
Report actual results and any untested hosts or states.

## Failure and Recovery

If the data boundary is missing, isolate the interface and report what cannot run. Preserve user data and avoid introducing a backend or a new package by assumption.

## Example

For customer creation, validate a name, prevent duplicate submission, show the created record, then exercise storage failure and retry.
