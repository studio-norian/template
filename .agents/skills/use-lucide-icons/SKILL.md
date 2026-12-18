---
name: use-lucide-icons
description: Build, style, select, debug and migrate Lucide React icons. Use for typed icon components, sizing and stroke, accessible icon buttons, Mantine integration, dynamic icon names, custom/Lab icons, bundle performance and Lucide v1 migration.
---

# Use Lucide Icons

## Responsibility

Own icon choice and semantics. Delegate component behavior to use-mantine.

**Acceptance.** Check the accessible name, decorative hiding and size against project tokens.

## Purpose and Scope

Use Lucide React to produce consistent, accessible application iconography. Select
icons by meaning, use verified exports and preserve a small static dependency graph.
This skill focuses on React; other Lucide adapters have different APIs.

## Inputs and Prerequisites

Inspect lucide-react's installed version/exports, existing icon wrappers, design
tokens, control semantics and translation resources. Identify whether an icon is
decorative, an independent image, a control affordance or a state indicator.
Resolve the installed version from the lockfile; root AGENTS.md owns stack selection.
For non-trivial icon sizing, weight or hierarchy decisions, consult
[how-design](../how-design/SKILL.md); routine icons follow the installed Mantine and
Lucide contracts. The final icon must still be a verified Lucide export, never an
external design-system import.

## Reference Routing

Start with [index](references/index.md) and only the relevant topic. Check
[sources](references/sources.md) for v1 versus older package behavior. Paths are
skill-relative; commands for application checks run at the project root.

## Workflow

Choose detail, control, action, feature or empty roles from uiTokens.icons. Keep optical weight consistent and hide decorative duplicates from assistive technology.

1. **Select:** find an appropriate official icon and confirm its export in the actual
   installation. Prefer consistent metaphors; don't invent names from memory.
2. **Import:** use named imports for known icons. Choose a bounded typed registry
   before using dynamic loading for externally supplied names.
3. **Compose:** apply shared size/stroke/color tokens and preserve SVG props/ref when
   wrapping. Use actual buttons/links for actions/navigation.
4. **Name:** localize the control's accessible name; leave a decorative child icon
   hidden. Expose a standalone meaningful SVG intentionally.
5. **Integrate:** adapt Mantine examples to Lucide, respect RTL/reduced motion and
   ensure deterministic prerendered markup in Next.js/Tauri.
6. **Verify:** inspect accessible roles/names, keyboard behavior, geometry, contrast,
   installed types and bundle behavior according to [verification](references/verification.md).
7. **Report:** list icons/wrappers changed, behavior and checks actually performed.

## Expected Output and Recovery

Deliver verified imports and accessible, consistently styled components. For missing
exports inspect version/aliases/v1 migration; for invisible strokes inspect inherited
color/CSS; for excess bundle size inspect namespace imports/dynamic registries. Never
replace a missing icon with an unrelated action metaphor merely to make compilation pass.

## Example

“Add an accessible save icon button”: read accessibility and integration, use a named
Save import and translated button label, wire the real save action, then check keyboard
focus and pending state. A translation-only text edit need not load this skill.
