---
name: how-design
description: "Authoritative design criteria and a complete practitioner's system distilled from Refactoring UI for designing, critiquing, refactoring and polishing user interfaces: hierarchy, spacing and layout, typography, color, depth, imagery, empty states and finishing details. Use for building or restyling screens and components, \"make this look better\" requests, design reviews, choosing scales or palettes, diagnosing flat/noisy/cramped/generic UI, or explaining why an interface feels unpolished."
---

# How Design

## Responsibility

Choose visual criteria for a design decision. Route implementation to use-mantine.

**Acceptance.** Explain the visual hierarchy and verify the affected states across widths.

## Purpose and Scope

Use hierarchy, proximity, contrast and typography to make the primary action clear. Preserve existing Mantine tokens and project conventions.

## Inputs and Prerequisites

Identify the user, job, visual problem, constraints and existing patterns. For UI delivery follow [design-ui-ux](../design-ui-ux/SKILL.md).

## Reference Routing

Use [the full workflow](references/workflow.md) for a new visual direction, a complete review, examples or source attribution. For a focused decision load one topic.

| Reference | Read when |
| --- | --- |
| [Process and personality](references/process-and-personality.md) | Starting from a blank page, scoping an MVP, choosing a visual direction, limiting choices or setting up systems. |
| [Hierarchy](references/hierarchy.md) | Everything competes, the primary action is unclear, labels dominate, text/icon weight is unbalanced or actions lack priority. |
| [Layout and spacing](references/layout-and-spacing.md) | The UI feels cramped, too empty, too wide, inconsistently spaced, grid-constrained or wrong at different widths. |
| [Typography](references/typography.md) | Type feels generic, headings are off, lines are too long, text is hard to read, links overwhelm or numbers do not align. |
| [Color](references/color.md) | Choosing a palette, fixing contrast, correcting muddy/washed-out colors, tinting greys or designing semantic states. |
| [Depth](references/depth.md) | The UI feels flat, shadows look dirty, cards/modals need elevation, or raised/inset elements are inconsistent. |
| [Images](references/images.md) | Using photos, text over images, icons or screenshots at the wrong size, avatars/thumbnails or user-uploaded content. |
| [Finishing touches](references/finishing-touches.md) | The design is competent but bland, empty states are weak, borders are everywhere or components feel generic. |
| [Leveling up](references/leveling-up.md) | Improving design judgment, reverse-engineering good interfaces or teaching the practice. |
| [Audit playbook](references/audit-playbook.md) | Reviewing an existing screen, pull request or screenshot, or diagnosing a vague "make it better" request. |
| [Quick reference](references/quick-reference.md) | Choosing initial spacing, type, color, elevation, radius, contrast or action defaults for a project without an established system. |
| [Component recipes](references/component-recipes.md) | Building a common surface such as an app shell, page header, form, table, card, modal, dashboard, auth screen, settings page or marketing section. |
| [Design system contract](references/design-system-contract.md) | Defining token ownership, adding a component pattern, resolving a skill/theme conflict or preventing design-system drift. |

## Workflow

Compare content-first layouts at identical widths. Check rhythm, cropping, visual weight, reading measure and alignment. Reject ornamental metrics and repeated containers. Capture before and after for each material correction.

1. Rank content and actions by importance. Check the smallest layout first.
2. Adjust one cause at a time using theme roles. Compare alternatives for substantial changes.
3. Review focus, contrast, long copy, empty and error states. Use the project verification rules.

### Check the edges

Use the [spacing contract](../../../docs/ui-patterns.md#spacing-contract).
Identify the viewport, content column, panel and control boundaries separately.
Start at 320px. Place a long label in the last row, then compare the smallest
clearance on each side with the role minimum. Inspect the painted background
on hover and the focus ring at scroll limits. Preserve intentional alignment
when an unboxed row shares its parent's gutter.

## Expected Output

Explain the decision, affected users and evidence. During review prioritize blocked tasks and show a concrete correction.

## Failure and Recovery

If a token or pattern conflicts with accessibility, identify the failing state and propose a reusable adjustment in the theme.

## Example

For competing actions, compare emphasis and keyboard order before adding color.
