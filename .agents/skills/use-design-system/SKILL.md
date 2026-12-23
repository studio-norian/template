---
name: use-design-system
description: "Apply Norian tokens, component variants and CSS Modules across products."
---

# Use Design System

## Responsibility

Apply Norian tokens, component variants and CSS Modules across products.

**Acceptance.** The selected design works with the product theme and preserves local overrides. Both style checks pass.

## Purpose and Scope

Map a selected proposal to the application or change a shared component. For static exploration follow the [prototype procedure](../design-proposal/SKILL.md#static-prototype) first.

## Inputs and Prerequisites

Read config/design.json, config/brand.json, styles/brand.ts, styles/tokens.css and styles/brand.css when present. Find the nearest pattern and its documented states.

## Reference Routing

Use [Norian](../../../docs/norian-design.md) for acceptance and [UI patterns](../../../docs/ui-patterns.md) for layouts.

## Workflow

Preserve the [product theme](../../../docs/design-style.md#product-theme). Choose a built-in family with project:configure -- --palette nord, or keep default. Use the semantic roles in styles/tokens.css. Check light and dark in the browser. Map existing palette families to roles before adding tokens. Use uiTokens.colors for Mantine color props and CSS variables in CSS Modules. Avoid literal colors, inline overrides and hardcoded var() fallbacks.

Reuse a shared pattern or Mantine variant. Map visual decisions to semantic roles. Use imported module classes and state attributes. Add missing tokens only at their owner. Check both themes, keyboard, translations and narrow screens. Run npm run lint and npm run lint:css.

Before writing a large stylesheet, check registered grid roles in styles/tokens.css and allowed breakpoints in scripts/lint-css.mjs. Check the first real card and action at 320px. Run `npm run lint:css` early. Test colored alerts, badges and their titles in both themes with axe.

For a new product, verify [profile resolution](../../../docs/design-style.md) in the rendered result. Check a heading, an action and a representative content surface at 320 and 1280 pixels. Record computed differences from the intended identity before making local adjustments. Preserve approved shared components.

### Implement a selected proposal

1. Start from the chosen variant and its fixed records. Preserve its navigation, hierarchy, reading order and local assets. Implement the [actual shell and color roles](../../../docs/design-style.md#navigation-and-visual-consistency) even if the starter layout needs replacement. Do not restart ideation. Build real React components with state and handlers. Never embed the prototype or its screenshots.
2. Inspect the shell before composing the route. Preserve the root providers. For a standalone surface let its local layout own the header and one main landmark. Keep the workspace shell on other routes. Give settings a discoverable, labeled path and test the return. Avoid duplicate headers, hidden shortcuts or positive tab indices.
3. Prefer the semantic Mantine control closest to the task. When its default chrome conflicts with the reference, use the documented unstyled variant or UnstyledButton. Own the focus ring, disabled treatment, spacing, target size and contrast. Keep locale-specific labels intact, including punctuation and spaces. Scope alert assertions to the affected form or main region.
4. Match the computed cascade at the target widths. Inspect font family, weight, line-height, tracking, image aspect ratio, container width and default margins. Check inherited font smoothing only when geometry matches and differences cluster around glyphs. Resolve conflicting rules with a scoped selector. Preserve clearer focus indicators even when pixels differ.
5. Run [the fidelity review](../design-review/SKILL.md#compare-a-proposal-with-its-implementation) before claiming parity.

### Ownership and handoff

- Map the task to a pattern in components/shared and use its public props. Keep feature-specific composition with the feature. Check Mantine slots in [the implementation guide](../use-mantine/SKILL.md).
- Read the semantic role in styles/tokens.css before adding a color or dimension. A change to a primitive affects every consumer. Follow [token ownership](../../rules/design-system.md) for product roles. Check that shared styles remain independent of those roles.
- Use className from a CSS Module. For Mantine slots pass the module or a static map such as `classNames={{ title: css.title }}`. Each value must directly reference an imported module class. Represent state with data attributes. Reject style tags, DOM style mutations, JSX prop bags and presentation shortcuts even in prototypes.
- Inspect the rendered result with focus, pointer, validation, long text and reduced motion. Hand the task, captures and remaining risks to [review](../design-review/SKILL.md).

## Expected Output

Component and role mapping, preserved overrides, verification evidence and any documented runtime styles.

## Failure and Recovery

If a role is unresolved, inspect its provider and both themes. Keep temporary palette choices in the prototype. Validate branded colors on the actual rendered controls.

## Example

A magazine index has compact titles but its reading view inherits a larger article rule. Inspect the winning selector in each state, then verify the body position and the save action after the fix.
