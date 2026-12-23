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

For a small feature keep the page in public.tsx alongside its CSS Module and optional records.ts. Split internal components only when responsibilities grow. Existing public.ts entry points remain valid.

1. For a new product, start with [use-template](../use-template/SKILL.md) and carry its chosen [visual direction](../design-direction/SKILL.md) into the first view. Preserve established identities. Check config/views.json. For one primary task replace features/home/components/home-view.tsx, update home and nav labels in both navigation.json locales and extend the Home journey in testing/e2e/app.spec.ts. Keep the Settings path and mobile navigation check. Replace the sample burger interaction with the chosen navigation, including the return path.
2. For a new view, preview `npm run feature:add -- --name customers --title-en Customers --title-es Clientes --navigation --persistence local --dry-run`. Remove --dry-run to write. Choose one variant below.
3. The generator registers the route, navigation, locales and tests. Run i18n:generate only after manual registry or message group changes.
4. Adapt the sample to the actual task. Define the data owner, validate external input and keep drafts separate from saved records. Review layout, keyboard access, feedback and recovery on mobile and desktop.
5. Test a domain invariant at its boundary. Try adjacent bookings, a withdrawal down to zero or a repeated final transition. In the critical journey reject an invalid action, correct it without losing input, reload and verify the saved result. The shared Playwright page starts in English. Use `context.newPage()` before visiting any route to test the configured initial language.

| Need | Flags |
| --- | --- |
| Read-only page | Omit --form and --persistence |
| In-memory form, cleared on reload | --form |
| Local list of non-sensitive names | --persistence local (includes the form) |

Omit --navigation for an internal view. A generated name field is only a starting point for richer data.

## Expected Output

Return a working slice, the files and contracts changed, and evidence for success, validation and recovery.

## Verification and Completion

Select applicable checks from [verification rules](../../rules/verification.md).
Report actual results and any untested hosts or states.

## Failure and Recovery

If the data boundary is missing, isolate the interface and report what cannot run. Preserve user data and avoid introducing a backend or a new package by assumption.

## Example

For customer creation, validate a name, prevent duplicate submission, show the created record, then exercise storage failure and retry.
