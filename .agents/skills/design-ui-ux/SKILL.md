---
name: design-ui-ux
description: Design, implement, review and polish UI and UX in this project. Use for any screen, component, layout, navigation, form, state, copy, theme, icon, motion or interaction change, including "make it look better" and UX reviews.
---

# Design UI/UX

## Responsibility

Coordinate interface work. Delegate specific visual judgments to how-design and library APIs to their owners.

**Acceptance.** Trace the user action to success and recovery. Record browser and applicable native evidence and gaps.

## Purpose and Scope

Use the smallest workflow that covers the requested interface change. Keep the same accessibility and verification requirements at every scope.

## Inputs and Prerequisites

Inspect the affected view, its current behavior and the [design rules](../../rules/design-system.md). Identify the primary task and recovery path.

## Reference Routing

- Copy only. Use [i18next](../use-i18next/SKILL.md) and the relevant [voice guidance](../../../docs/content-and-ux.md) for new messages.
- Icon only. Use [Lucide](../use-lucide-icons/SKILL.md) and the local token.
- Spacing or component change. Use [Mantine](../use-mantine/SKILL.md) and the matching [project pattern](../../../docs/ui-patterns.md).
- Visual judgment. Use [how-design](../how-design/SKILL.md) and its matching topic.
- Keyboard, reflow or screen reader issues. Use [accessibility](../use-accessibility/SKILL.md).
- Tauri interaction or system navigation. Use [native UX runs](../use-tauri2/references/testing.md#native-ux-runs).
- Startup or rendering regression. Use [performance](../use-performance/SKILL.md).
- New screen, multi-step flow or full review. Follow [the detailed workflow](references/workflow.md), including the state inventory and evidence format.

## Workflow

- Approved reference. Trace [direction](../design-direction/SKILL.md) and implement the approved hierarchy, navigation and palette directly. Compare rendered results at matching widths. Avoid generating alternatives unless requested.
- Open navigation or layout brief. Use [proposals](../design-proposal/SKILL.md) for the undecided parts. Keep the established identity. A specific menu fix only needs implementation and verification.
- New product or redesign. Treat the starter shell and theme as provisional. Choose an identity before copying page components. Start with [direction](../design-direction/SKILL.md), then [proposals](../design-proposal/SKILL.md). For exploration only, stop after [review](../design-review/SKILL.md) and the recommendation. Do not change product routes or run the application gate for isolated prototypes.
- Implementation. Map the selected flow through [system](../use-design-system/SKILL.md) and follow the steps below.
- Evaluation only. Start with the rendered task and [review](../design-review/SKILL.md). Skip generating alternatives unless requested.

Avoid overlapping builds in the same checkout. After a successful local check:all with a fresh export, use `npm run ui:audit -- --no-build` before further edits. Rebuild after changes. The entry audit still needs a task-specific interaction check.

1. Trace the current action, affected states and boundary. Reuse working patterns.
2. Implement or review the smallest coherent change. Preserve focus, localization and responsive layout.
3. Apply [UI verification](../../rules/verification.md#ui-and-ux-verification). Test the changed state, keyboard operation and recovery. Apply the [accessibility workflow](../use-accessibility/SKILL.md#workflow) to open dialogs and populated indicators.

## Expected Output

Report observed behavior, checks, evidence and unverified platforms. For reviews identify severity, reproduction and the fix.

## Failure and Recovery

If a journey fails, reproduce with fresh state and isolate layout, data and translation failures. Record unavailable browser coverage explicitly.

## Example

For one translated button label, check the locale files, accessible name and fit without loading the full design review.
