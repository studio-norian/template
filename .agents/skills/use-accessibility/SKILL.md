---
name: use-accessibility
description: "Audit or fix keyboard access, focus, assistive names, screen reader behavior, reflow and motion barriers."
---

# Accessibility

## Purpose and Scope

Audit or fix keyboard access, focus, assistive names, screen reader behavior, reflow and motion barriers.

## Responsibility

Own accessible task completion. Use design-ui-ux for overall design and use-playwright for browser automation.

**Acceptance.** Complete the task without a pointer, verify recovery and distinguish automated checks from manual assistive technology results.

## Inputs and Prerequisites

Identify the route, task, browser, supported languages, interaction states and affected users. Inspect semantic markup and any existing critical journey.

## Reference Routing

Use [browser checks](../use-playwright/references/accessibility-visuals.md) for axe and focus evidence, [icons](../use-lucide-icons/SKILL.md) for naming and [motion](../use-motion/SKILL.md) for reduced motion.

## Workflow

Apply the [AA matrix](../../../docs/norian-design.md#acceptance). Record observed keyboard, zoom, reflow, contrast and assistive technology results separately.

1. Walk the task with Tab, Shift+Tab, Enter, Space and widget-specific keys. Confirm visible focus, logical order, no trap and focus return after closing dialogs.
2. Inspect the accessibility tree for role, name, state and description. Check heading order, labels, error association and announced changes. Verify actual speech and navigation with a screen reader when available.
3. Test narrow widths, zoom, long translations, light and dark contrast, non-color cues, touch targets and reduced motion. On devices check swipe order, orientation and the virtual keyboard.
   - With the overlay open, trigger an invalid submission. Run axe on the whole page including portals with landmark rules enabled. Confirm the overlay adds no banner. Check the close control by name, correct the input and verify focus return. Let entrance transitions settle before measuring contrast. Check transient notifications while they are still visible. An entry scan misses these states.
   - For graphical states, render adjacent values such as free and occupied intervals. Measure their actual contrast in each scheme against the [AA matrix](../../../docs/norian-design.md#acceptance) and check that a label or shape carries the same information without color.
4. Reproduce each barrier in a named state. Prefer native semantics and Mantine controls. Fix the cause without hiding meaningful content.
5. Repeat the manual path and run the UI audit. Add a regression to the existing journey or component test for the blocked action.

### Focus after a transition

On error, retry, confirmation and return, inspect the active element after
layout settles and before the next interaction. Compare its bounds and focus
indicator with the visible viewport, clipping ancestors, fixed bars and keyboard.
Record fully hidden, partially obscured or fully visible, with a screenshot.
A matching active element and `:focus-visible` can still be offscreen.

If focus moves to hidden feedback, reveal it with minimal scrolling and retest
the shortest supported window. Keep the next action reachable. Verify speech
separately. Programmatic clicks, synthetic key events and assisted scrolling
cannot establish keyboard or touch operability.

## Expected Output

List affected users, impact, steps, observed behavior, fix and retest evidence by platform.

## Verification and Completion

Apply the [verification rules](../../rules/verification.md) and report observed results separately from untested conditions.

## Failure and Recovery

If a device or reader is unavailable, report the untested combination. For an axe finding inspect the actual DOM and state before deciding on a remedy.

## Example

For a failed form submission, follow focus to the first invalid field, verify the announced message, correct it and submit again.
