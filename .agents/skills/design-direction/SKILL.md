---
name: design-direction
description: "Define a visual identity for a new product or a major repositioning."
---

# Design Direction

## Responsibility

Define a visual identity for a new product or a major repositioning.

**Acceptance.** The brief names a costly mistake, an observable trust signal and a stress case that could invalidate the direction.

## Purpose and Scope

Set direction once per new identity. For an existing screen preserve its approved direction unless the brief calls for a redesign.

## Inputs and Prerequisites

Capture the audience, frequent tasks, brand assets, device constraints and existing identity.

## Reference Routing

Use [Norian](../../../docs/norian-design.md) for acceptance and [UI patterns](../../../docs/ui-patterns.md) for layouts.

## Workflow

### From a reference or a blank canvas

Use the [navigation and palette guide](../../../docs/design-style.md#navigation-and-visual-consistency) before choosing the shell. If supplied, study reference screens at two widths. Extract their hierarchy, layout, navigation behavior and semantic colors independently. Keep the reference as the target even when no profile matches. Adapt the product shell and local tokens instead of reducing the design to a preset. Skip competing identities when a design is approved.

### New identity

For an open brief, write one provisional sentence before sketching. Include the place of use, how the person interacts with the device, the two tasks they alternate and a visual reference grounded in their work. For example, a dispatcher compares departures at a desk while a courier scans stops one-handed outside. These imply different navigation, scale and contrast even with identical records. State assumptions and avoid adding features outside the brief.

1. Identify the frequent action, the costly error, an observable trust signal and a stress case. Name the object users recognize first and one visual property that conveys its state. Derive the composition from this relationship before opening a demo. A template default is provisional.
2. Compare two plausible visual directions using the same content. Explore navigation and palette independently. Preserve fixed choices and vary the remaining dimensions. Start with two user journeys and two brand associations before looking at preset colors. For each candidate name the destinations, return path, active state, surface and action hue. Then choose a profile as the implementation base. Give each a different composition and at least two different visual decisions from type, spacing rhythm, surface geometry and color roles. Sketch the silhouettes at 320 and 1280 pixels with the names hidden. Reuse these sketches in the proposal workflow. Render the interaction variants only for the selected identity. Reject a generic layout that could change industries by replacing labels alone.
3. Choose the direction that makes the task and failure easiest to recognize. Include one recognizable domain cue that carries information, such as route stops ordered along a path or crop batches grouped by harvest window. Avoid decorative motifs that obscure the data.
4. Before implementing, state a compact decision in the working notes. Include the actual profile ID, navigation, density, typography, surface treatment, accent and its semantic role, and the cue that survives on mobile. Give one reason to discard the other direction. No extra project file is needed.
5. Apply it to the generated product. Set config/design.json and config/brand.json deliberately. Inspect the resolved theme and computed result including dark mode. A request for a professional result does not prescribe the profile named professional. Apply the same test to every navigation choice, including the starter shell. Explain what it makes easier and what it costs. Explain the chosen action hue, surface and selected state in each scheme. Keep changes out of the shared starter.

### Scope and handoff

- Respect supplied designs, existing identities and accessibility requirements. For a routine feature stay inside the product identity.
- For several products, compare structure, type, density, surfaces and accent side by side. Check whether two different token names still read as the same hue. If so, compare one genuinely different palette on the same controls before deciding. Revisit accidental repetition, especially shared shells and unchanged first screens. Never force arbitrary variety within one brand.
- Pass the winning visual direction, task and fixed records to [proposal comparison](../design-proposal/SKILL.md). Mark which choices are fixed and which remain open. Keep the selected identity consistent while exploring interactions.

## Expected Output

A compact decision, the rejected alternative, reference sources when used and one measurable sign the design works.

## Failure and Recovery

If brand assets are missing, label the provisional choices and keep them out of shared defaults. Record which decision needs brand validation.

## Example

For a clinic prioritize legible times, quick recovery and an agenda over a decorative dashboard.
