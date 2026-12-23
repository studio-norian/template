---
name: design-proposal
description: "Compare alternative layouts before implementing a new product or major redesign."
---

# Design Proposal

## Responsibility

Compare alternative layouts before implementing a new product or major redesign.

**Acceptance.** A reviewer can replay the same task on all options and distinguish them without color.

## Purpose and Scope

Explore a new product or substantial redesign. Reuse an approved option for routine screen changes. Honor a narrower user brief.

## Inputs and Prerequisites

Obtain the direction brief, identical realistic content, a primary task and the existing design settings.

## Reference Routing

Use [Norian](../../../docs/norian-design.md) for acceptance and [UI patterns](../../../docs/ui-patterns.md) for layouts.

## Workflow

### Explore the open decisions

1. Keep the task, records, brand and approved constraints constant. List plausible ways to organize the work using the [navigation guide](../../../docs/design-style.md#navigation-and-visual-consistency). Consider what stays visible, what opens on demand, where utilities live and how the user gets back.
2. Sketch three distinct information structures in grayscale for an open study. When several menu families fit, compare them. When one family fits best or is requested, vary its grouping, disclosure, placement and relationship to the content. A focused screen can work without persistent navigation. Never add destinations to fill a layout.
3. Give each option a hypothesis and an observable reason to reject it. Show a real difference in what users see, compare or do. Vary composition, hierarchy, density, typography or imagery within the identity. A palette swap or moving the same menu to another edge is insufficient.
4. Sketch mobile behavior deliberately. At 320px preserve the essential comparison and a reachable return path. Carry the winning structure and identity into the full-color handoff.

### Include the navigation under review

When choosing the shell, render the actual destinations, current location and trigger in every candidate at both widths. Use the same real trip in each, such as opening Settings and returning to the current record. Implement the trip in the prototype and test it. Capture a hidden menu open as well as closed. When several models fit, change how users reach a destination in at least two candidates. For a fixed menu family, compare how its grouping or disclosure affects that trip.

To isolate a menu decision, hold the content layout constant for the same trip. If a whole concept changes at once, report it as a comparison of complete designs. Verify that the last control can scroll clear of fixed bars and receive visible focus. Fix accidental overlap or clipping before judging the pattern.

A comparison of cards, rows and columns without the shell only tests content layout. Label it accordingly. Passing a static audit does not verify navigation. Skip shell experiments when navigation is approved or outside scope.

### Before drawing each variant

Specify the [spacing roles](../../../docs/ui-patterns.md#spacing-contract) for
page gutters at each breakpoint, panel and form insets, actions, rows, alerts
and section gaps. Name the element that supplies each inset. Record deliberate
edge-to-edge elements and why they stay legible. Show the tightest control at
rest and highlighted, with the longest label. Include measured gaps and the
tokens in the selected handoff.

### Comparison procedure

1. Freeze one fixture with realistic names, a long translation and an incomplete record. Write a measurable task and its starting state.
2. Vary the interaction model, information priority or navigation in each option. Annotate the first visible action and what remains available when the keyboard opens.
3. Supply a rendered comparison at 390 and 1280 CSS pixels for each option. Use the same content, zoom and theme. Show how the preferred option behaves at 320 and with keyboard navigation. Link each capture to its prototype state.
4. Compare time or steps only when measured. Mark predicted friction as a hypothesis. Reject paths that lose work, hide essential information or require an inaccessible control.
5. Freeze the selected variant before [implementation](../use-design-system/SKILL.md). Supply its URL with failure parameters, locale, fixture, theme, assets, font stack and capture directory. Name the heading, primary control and one context marker to compare. Record the starting focus, actions, retry and return positions. Identify intentional changes. Keep discarded experiments out of production routes.

### Static prototype

Keep experiments in an ignored `.ui-audit/proposals/<case>/` directory. Reuse an existing product environment if integration is the question. For an isolated study use a local index.html with a quoted html lang, a main landmark, local assets, external JS and CSS, and `?variant=A`, `B` or `C`. Load the same fixture on each fresh start. Document how to trigger the failure deterministically.

Copy styles/tokens.css into the case. Its Mantine variables need a provider. In standalone HTML define only the consumed provider variables in a separate local palette stylesheet for both themes. Keep inline styles out. Static CSS does not prove CSS Module or Mantine integration.

Run `npm run ui:audit -- --prototype .ui-audit/proposals/demo --out .ui-audit/reports/demo` with your case name and an empty output path. Chromium intercepts local requests. Inspect report.md and compare the linked captures. Verify that the three variants actually differ. This command samples hover and keyboard focus on entry screens. It does not submit actions. Test the task and retry separately with [review](../design-review/SKILL.md). No product build for a standalone study.

## Expected Output

Three visual alternatives, each with concept, layout, palette, type, interactions, mobile adaptation, strengths and risks. Recommend one with evidence.

## Failure and Recovery

A missing runtime limits the deliverable to concepts. Identify untested paths. A screenshot cannot establish correct focus, recovery or persistence.

## Example

Compare agenda, queue and calendar for the same six appointments. Changing the accent alone fails.
