---
name: design-review
description: "Critique rendered UI independently and verify fixes after implementation."
---

# Design Review

## Responsibility

Critique rendered UI independently and verify fixes after implementation.

**Acceptance.** Rank by observed task completion, then compare readability, hierarchy and brand fit. A blocker disqualifies an option.

## Purpose and Scope

Review a prototype or implemented flow. Keep a focused fix scoped to its affected states.

## Inputs and Prerequisites

Start from the user task and rendered evidence. Hide implementation rationale and benchmark answers during the first pass.

## Reference Routing

Use [Norian](../../../docs/norian-design.md) for acceptance and [UI patterns](../../../docs/ui-patterns.md) for layouts. Use [calibration](../design-ui-ux/references/calibration.md) when scoring.

## Workflow

1. Before reading the author's recommendation, rank the entries with the same content and viewport. Record what is visible before scrolling and which action appears primary.
2. Start fresh for each run. Use Tab, arrows, Space, Enter and Escape without programmatic focus. Check focus visibility, order and return. For repeated controls, locate one by its full accessible name including the distinguishing date, time or item. Check the visible label is included.
3. Trigger a realistic failure. Check the original selection, available alternatives, unchanged data and announcement. Retry, verify the result once, then return and compare the previous filter, scroll position and focus. Reload when persistence is promised.
4. Inspect both themes, long labels and narrow screens. Run axe on meaningful transitions as well as entry. Record actions or scroll distance with starting conditions. Do not turn key counts into claims about speed.
5. Report severity, user impact, variant, evidence, reproduction, correction and retest. Compare with the author's ranking only after recording yours. Use [calibration](../design-ui-ux/references/calibration.md#product-review) for numerical reviews. Keep visual preference separate from task blockers.

### Navigation and color

When choosing navigation, first verify that every candidate actually shows the way to a second destination and back. Request the missing interaction before ranking menus. A filter, a new-record button and a change of layout are not trips between pages. Evaluate the task before naming the pattern. Compare discoverability, switching effort, usable content area, orientation and recovery with the same records. Show an expandable menu closed and open. Check every path by keyboard and touch where available. Reward a clear, distinctive solution without awarding points for novelty, a particular menu family or the number of patterns shown.

For each viable option, identify a real condition under which it would win. Distinguish measured steps from predicted ease. Give the chosen pattern a reason tied to the task and identify its main compromise. Avoid generalizing a two-destination result to a deeper product.

Replay the winning prototype journey in the implementation with the real utility controls and translated labels. Record any extra focus stops or lost context. Trace entry, destination change, back, refresh and preferences using the actual controls at both widths. Verify active location, focus, zoom and safe content insets. For reference work, compare the same state at matching widths. Report differences in navigation, surface, action, selection and focus separately. Sample computed colors in both themes. Test populated data and a failed action. Distinguish intentional shared conventions from inherited defaults.

### Visual identity check

For a new identity, compare the rendered screen to the selected direction before approval. Cover the name and view a grayscale thumbnail. Identify the primary action and the visual feature carrying domain information. Then check the rendered typography, density, surfaces and accent against the brief in both themes. Compare products only when the review covers several. Report global navigation separately from local actions and filters. Compare rendered action colors separately from configured theme names. If candidates converge, revisit the context of use and test a different route through the same task before changing decoration. Check the first viewport before scrolling as well as the full page. If a defining cue disappears below the fold, verify the user can still locate the next action. A different preset with the same visible composition is weak evidence. Never trade task completion or accessibility for novelty.

### Spacing acceptance

Apply the [spacing contract](../../../docs/ui-patterns.md#spacing-contract) at
each width. Check page edges, inner surfaces and independent section gaps.
Compare rest, hover, keyboard focus, pressed, selected, error and success.
Measure the closest rendered label on both sides. Record role, state, width,
actual and minimum gap, screenshot and exception rationale. Reject text
touching a painted edge or clipped focus. Retest the exact state after repair.
Review warnings and unsampled interactions manually before approval.

### Review a Tauri implementation

Follow [native UX runs](../use-tauri2/references/testing.md#native-ux-runs).
Use the default desktop window as well as a phone. Record the actual content
height after window chrome. Verify the launch path and visible navigation.
A static file path can select a different shell from the intended route.
Scope controls to the expected region and accessible name. If a selector
fails, check the visible result and stored data before declaring task failure.

Before any scripted scroll, record which parts of the error, alternative,
confirmation and next action are visible. Recheck after the final layout shift.
Report successful state changes separately from visible feedback and unaided
interaction. Compare themes separately when host defaults differ.

### Compare a proposal with its implementation

- Use [the comparison procedure](../design-ui-ux/references/calibration.md#implementation-fidelity) on a fresh export. Pair the chosen variant with its actual route. Compare the same records in each theme at identical viewport dimensions.
- Measure heading, main control and context marker boxes. Inspect text wrapping, illustrations, perceived contrast and focus visibility. Report layout, appearance and task outcomes separately.
- Repeat the original keyboard path without forcing focus. Check the accessible name when a wordmark becomes a link. Measure added stops and their purpose. Capture error, retry and success, then verify persisted data and return position as applicable.
- If a screenshot differs, check hydration, decoded images, computed typography, document height and scroll position before changing CSS. Solve the first divergent element. Review the new render against the unchanged original. Never trade accessible behavior for pixel equality.

## Expected Output

A prioritized critique with scored evidence, before and after comparisons, unresolved risks and untested devices.

## Failure and Recovery

If evidence is incomplete, name the gap and withhold approval. Distinguish a self-review from an independent one. Never infer persistence from a success message.

## Example

A fixed-height list with two records hides the editor below the fold. Show the mobile flow before and after progressive disclosure.
