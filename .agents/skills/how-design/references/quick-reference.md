# Quick Reference

Read when choosing initial spacing, type, color, elevation, radius, contrast or
action-hierarchy defaults, especially when the project has no established system.

These are fallbacks. Project rules, specs and ADRs win; installed Mantine theme
values and CSS variables win for implementation. Use these values to constrain
choices, not to create a parallel token layer. The detailed reference for a topic
explains and extends these tables; if a value conflicts, the detailed reference
wins.

## Spacing and sizing scale

Start from a 16px base and keep adjacent values at least roughly 25% apart.

| Step | Value | Typical use |
| --- | --- | --- |
| 1 | 4px | Icon-to-text gap, tight inner detail |
| 2 | 8px | Compact gap, chip padding |
| 3 | 12px | Control vertical padding, tight stack |
| 4 | 16px | Base gap, button horizontal padding |
| 5 | 24px | Card padding, form group gap |
| 6 | 32px | Section inner spacing |
| 7 | 48px | Large component gap |
| 8 | 64px | Section spacing |
| 9 | 96px | Page section spacing |
| 10 | 128px | Large section spacing |
| 11 | 192px | Hero/page rhythm |
| 12 | 256px | Large layout dimension |
| 13 | 384px | Panel/canvas dimension |
| 14 | 512px | Wide content dimension |
| 15 | 640px | Page container |
| 16 | 768px | Wide page container |

## Type scale

| Size | Typical role |
| --- | --- |
| 12px | Caption, metadata, dense UI |
| 14px | Secondary UI text, table cells |
| 16px | Body, default control text |
| 18px | Lead paragraph, large body |
| 20px | Small section title |
| 24px | Section title, card title |
| 30px | Page title |
| 36px | Large page title |
| 48px | Display |
| 60px | Large display |
| 72px | Hero display |

Use `px` or `rem`, not `em`, for the scale. Keep the scale constrained but large
enough for real interface roles.

## Text hierarchy

| Level | Color | Weight | Size |
| --- | --- | --- | --- |
| Primary | Darkest neutral | 400-700 as needed | Body or larger |
| Secondary | Mid grey | 400-500 | Same or one step smaller |
| Tertiary | Light grey | 400 | One or two steps smaller |

Two weights usually suffice: 400/500 for normal text and 600/700 for emphasis.
Avoid weights below 400 for small UI text.

## Line-height

| Font size | Line-height |
| --- | --- |
| 12-14px | 1.5-1.7 |
| 16-18px | 1.5-1.6 |
| 20-24px | 1.4-1.5 |
| 30-36px | 1.2-1.3 |
| 48px+ | 1.0-1.1 |

Use taller line-height for long lines and small text; shorter for large
headlines. Unitless values scale correctly.

## Color palette structure

| Role | Families | Shades | Notes |
| --- | --- | --- | --- |
| Neutrals | 1 grey family, optionally tinted | 8-10 | Text, surfaces, borders, panels |
| Primary | 1-2 families | 5-10 each | Primary actions, active navigation, brand |
| Semantic | Success, warning, danger, info | 5-10 each | Use sparingly, always with a non-color cue |
| Categorical | As needed | 5-10 each | Charts, calendars, tags; prefer contrast and patterns too |

## Elevation

| Level | Example shadow | Use |
| --- | --- | --- |
| 0 | none | Page content, flat surfaces |
| 1 | `0 1px 3px rgb(0 0 0 / 0.2)` | Buttons, subtle cards |
| 2 | `0 4px 6px rgb(0 0 0 / 0.2)` | Raised cards, sticky bars |
| 3 | `0 5px 15px rgb(0 0 0 / 0.2)` | Dropdowns, popovers |
| 4 | `0 10px 24px rgb(0 0 0 / 0.2)` | Drawers, large panels |
| 5 | `0 15px 35px rgb(0 0 0 / 0.2)` | Modals, highest focus |

Adapt shadow color and alpha to the surface. A shadow that is too dark or too
blurred looks dirty; a two-part shadow looks more natural.

## Contrast minimums

- Normal text: 4.5:1.
- Large text (about 24px regular or 18.66px bold): 3:1.
- Essential UI boundaries and graphical objects: 3:1.
- Focus indicators: clearly visible against adjacent colors; do not rely on the
  browser default if it disappears on your surface.
- These are minimums. Body text usually benefits from more contrast, not less.

## Radius and personality

| Radius | Feel | Use |
| --- | --- | --- |
| 0 | Serious, formal, editorial | Brand that wants precision or print-like rigor |
| Small (2-6px) | Neutral, professional | Most productivity and enterprise UI |
| Medium (8-12px) | Friendly, modern | Consumer apps, cards, inputs |
| Large (16px+) | Playful, soft | Lifestyle, education, playful brands |

Choose one radius language and apply it consistently. Pills are a separate
language; do not mix them with square cards without intent.

## Action hierarchy

| Level | Treatment | Count |
| --- | --- | --- |
| Primary | Solid, high-contrast background | At most one per view |
| Secondary | Outline or lower-contrast fill | A few |
| Tertiary | Link-style, quiet | A few, often in overflow |
| Destructive | Depends on context | Usually secondary until confirmed |

Destructive does not mean "big red primary." If it is not the main action, style
it as secondary or tertiary and confirm in a dialog where it becomes primary.
