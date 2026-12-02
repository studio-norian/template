---
name: how-design
description: Authoritative design criteria and a complete practitioner's system distilled from Refactoring UI for designing, critiquing, refactoring and polishing user interfaces: hierarchy, spacing and layout, typography, color, depth, imagery, empty states and finishing details. Use for building or restyling screens and components, "make this look better" requests, design reviews, choosing scales or palettes, diagnosing flat/noisy/cramped/generic UI, or explaining why an interface feels unpolished.
---

# How Design

## Purpose and Scope

A practitioner's field manual for making software interfaces look and feel
designed without a dedicated designer. It covers both zero-to-one feature design
and refactoring an existing interface.

Use this skill to:

- Design a screen, feature or component from a blank page.
- Review or refactor an interface that feels noisy, cramped, flat, generic or
  inconsistent.
- Choose spacing, type, color, radius, border and elevation systems.
- Explain design decisions in concrete, testable terms instead of taste.
- Teach another agent or person the reasoning behind the rules.

Boundaries:

- This is framework-agnostic visual design guidance. Apply it through the
  project's existing component library, tokens and accessibility rules; do not
  add a dependency or replace an established design system.
- When project tokens already exist, they win. The scales in this skill are
  sensible defaults for projects without a system, not an excuse to fork one.
- This skill does not replace user research, content strategy, brand guidelines,
  legal requirements or a real accessibility audit. Visual contrast advice is a
  starting point, not WCAG certification.
- The guidance is opinionated. A deliberate, documented deviation is acceptable
  when content, brand, platform conventions or verified user needs require it.

Source: distilled from *Refactoring UI* by Adam Wathan and Steve Schoger (2018).
This is an independent educational summary of its principles, not an official
publication, affiliation or substitute for the book.

## Source of Truth

This skill is the authoritative project source for **design intent and review
criteria**: hierarchy, spacing logic, typography roles, color roles, depth,
imagery, states, component recipes and audit severity. It is not a component
library or a token file.

Mantine is the authoritative source for **implemented tokens, components and
runtime behavior**. The project theme and CSS variables hold the real spacing,
color, type, radius and shadow values.

| Domain | Authoritative source |
| --- | --- |
| Design principles, patterns and review criteria | This skill |
| Implemented tokens and theme values | Mantine theme and project CSS variables |
| Component APIs and behavior | Installed Mantine components |
| Copy and localization | i18next resources, with this skill's tone guidance |
| Visual/accessibility evidence | Browser checks, tests and project rules |

Rules:

- Use installed components and theme tokens. Do not create parallel spacing,
  color, type, radius or shadow tokens.
- If a project token exists, it wins for implementation. If a token is missing,
  add it to the theme or CSS variable layer deliberately.
- Project rules, specs and ADRs beat a generic heuristic. Verified accessibility
  and runtime behavior beat a visual preference.
- Do not add an external design-system runtime, token layer, font or component
  library.
- Keep examples and fallbacks in this skill; keep canonical values in the theme.

Read [the design system contract](references/design-system-contract.md) before
changing tokens, adding a component pattern or resolving a conflict between the
skill and the implementation.

## Core Doctrine

Twelve rules explain most of the book. Apply them in this order when unsure.

1. **Start with a feature, not a layout.** An app is a collection of features;
   design a real user job before designing navigation or the shell.
2. **Hierarchy is the design.** Make the important thing obviously important and
   the supporting things obviously secondary. Most "ugly" UI is unresolved
   hierarchy, not bad styling.
3. **De-emphasize competitors before amplifying the target.** If the primary
   element will not stand out, soften what is fighting it.
4. **Constrain choices with systems.** Pick values once, up front, then choose
   from the system. Arbitrary one-off values create inconsistency and slow every
   decision.
5. **Start with too much space, then remove it.** Adding space until something
   stops looking bad leaves it merely acceptable.
6. **Give content the width it needs.** Do not fill the canvas just because it is
   available; use max-widths, columns and fixed sidebars where appropriate.
7. **Type is hierarchy, not just size.** Weight, color, spacing, case and
   line-height do more than another font-size jump.
8. **Color is a system, not a swatch.** You need greys, a primary family, semantic
   accents and multiple shades, defined before use.
9. **Light comes from above.** Raised elements get a light top edge and a shadow
   below; inset elements get a shadow at the top and a light bottom edge.
10. **Depth is meaning.** Elevation tells the user what is closer, interactive or
    urgent; do not use shadows as decoration.
11. **States are part of the design.** Empty, loading, error, hover, focus,
    active, selected, disabled and long-content states are not afterthoughts.
12. **Polish is deliberate.** Fewer borders, intentional accents, custom defaults
    and a personality choice separate "competent" from "designed."

Before changing any screen, answer:

- What is the one thing the user must notice or do here?
- What is competing with it?
- What can be removed, softened or moved instead of added?

## Modes

Choose the workflow that matches the request.

- **Build mode** for a new screen, feature or component. Follow the Build
  Workflow below.
- **Review/refactor mode** for an existing interface, a screenshot, a pull
  request or "why does this look bad?" Follow
  [the audit playbook](references/audit-playbook.md).
- **Quick fix mode** for one narrow symptom. Use the symptom table in
  [the audit playbook](references/audit-playbook.md#symptom-to-fix) and load only
  the reference it points to.

## Build Workflow

### 1. Frame the feature

- Name the user, the job and the primary action.
- List the data, controls and states the feature needs.
- Decide what is explicitly out of scope. Design the smallest useful version.
- Do not start with the app shell, navigation or logo. Those decisions need
  information from real features.

Read [process and personality](references/process-and-personality.md) when the
page is blank, scope is expanding or the visual direction is undecided.

### 2. Explore in low fidelity

- Sketch three to five grayscale layout variants. Use paper and a thick marker,
  or a deliberately plain wireframe.
- Ignore typefaces, shadows, icons and color. They come later.
- Keep sketches disposable; do not polish a direction you have not chosen.
- Pick the variant that makes the primary action and content relationship
  clearest.

### 3. Choose a personality

- Choose three adjectives for the product voice, for example
  "calm, precise, trustworthy" or "warm, playful, approachable."
- Translate them into concrete choices: typeface category, color temperature and
  hue, corner radius and language tone.
- Make the choices consistent. Do not mix square and rounded corners, formal and
  casual copy, or elegant serifs and playful primaries without a reason.

Read [process and personality](references/process-and-personality.md#4-choose-a-personality)
for the mapping table.

### 4. Confirm the systems

Define or reuse values for:

- Spacing and sizing.
- Type scale, weights and line-heights.
- Color roles and shade families.
- Corner radii.
- Border widths.
- Elevation and shadows.
- Opacity levels.
- Content widths and breakpoints.

If the project has tokens, use them. If not, start from the defaults in the
[fast decision tables](#fast-decision-tables). Do not invent a new value for
every local decision.

### 5. Establish hierarchy

- Inventory every element on the screen.
- Rank them: primary, secondary, tertiary, decorative.
- Assign a visual treatment to each rank: dark/bold/large for primary, muted for
  secondary, smaller and lighter for tertiary.
- Choose at most one primary action per view. Most pages need one; some need
  none.
- Use labels only when format and context cannot identify the data.
- Separate visual hierarchy from document hierarchy: an `h1` can be small if the
  content, not the title, is the focus.

Read [hierarchy](references/hierarchy.md) when everything competes, the primary
action is unclear, labels dominate or buttons all look equal.

### 6. Lay out the page

- Start at a narrow width, around 400px, so constraints are real.
- Give each element the width it needs, not the width of the canvas.
- Use a fixed width for content that has an optimal width (forms, sidebars,
  reading columns) and fluid width only where scaling is actually desired.
- Group related elements with proximity. Space around a group must be clearly
  larger than space within it.
- Use the spacing scale for every gap, margin and padding.

Read [layout and spacing](references/layout-and-spacing.md) when the page feels
cramped, too empty, too wide, inconsistently spaced or constrained by a grid.

### 7. Set the type

- Assign sizes from the type scale to roles: caption, body, lead, section title,
  page title, display.
- Choose line-height by font size and line length, not one global value.
- Keep body line length around 45-75 characters.
- Align mixed sizes on the baseline, not the center.
- Use weight and color for emphasis before adding another size.
- Treat links according to context: obvious in prose, subtle in link-heavy UI.

Read [typography](references/typography.md) when text is hard to read, headings
feel disconnected, numbers do not align or links overwhelm the interface.

### 8. Assign color

- Map every color to a role: page background, surface, primary text, secondary
  text, tertiary text, border, primary action, accent, success, warning, danger,
  information.
- Use 8-10 greys, one or two primary families and a small set of semantic
  accents. Define 5-10 shades per family up front.
- Check contrast before polishing. Normal text needs at least 4.5:1; large text
  and essential UI boundaries need at least 3:1.
- Never use color as the only carrier of meaning.
- On colored surfaces, pick secondary text by hand from the same hue; do not use
  grey or transparent white.

Read [color](references/color.md) when choosing a palette, fixing contrast,
correcting muddy or washed-out colors, or designing semantic states.

### 9. Add depth and imagery

- Decide the elevation model: which elements sit on the page, which float and
  which are inset.
- Use one light source from above. Keep shadows subtle and purposeful.
- Use two-part shadows for natural elevation: a large soft shadow plus a tight
  contact shadow.
- Use images at their intended size. Do not blow up small icons or shrink dense
  screenshots.
- Protect text over images with an overlay, reduced image contrast, a colorize
  treatment or a soft text shadow.

Read [depth](references/depth.md) for raised/inset elements, shadow scales,
flat-design depth and overlap. Read [images](references/images.md) for photos,
text over images, icon/screenshot sizing and user-uploaded content.

### 10. Finish the states and details

- Design empty, loading, error, success, partial and long-content states.
- Give interactive elements hover, focus-visible, active, selected and disabled
  treatments.
- Prefer fewer borders: use background differences, spacing or a subtle shadow.
- Add one or two intentional accents, not decoration everywhere.
- Supercharge native defaults: icons in lists, custom checkboxes, stronger
  quotes, deliberate link treatment.
- Check dark mode, zoom, narrow widths and long translations.

Read [finishing touches](references/finishing-touches.md) when the design is
competent but bland, empty states are missing, borders are everywhere or
components feel generic.

### 11. Verify before claiming done

Run the checks in [Verification and Completion](#verification-and-completion).
Report what was checked and what could not be checked.

## Review Workflow

Use [the audit playbook](references/audit-playbook.md) for the full procedure.
The short version:

1. **Context:** identify the user job, primary action and constraints.
2. **First impression:** squint at the screen. What wins attention? Is that the
   right thing?
3. **Grayscale:** remove color mentally or with a filter. Does hierarchy
   survive?
4. **Hierarchy:** rank elements and find competitors, unclear actions and
   over-emphasized labels.
5. **Space and layout:** check grouping, scale consistency, widths and
   responsiveness.
6. **Type:** check scale, line length, line-height, alignment, links and
   letter-spacing.
7. **Color:** check roles, contrast, saturation at extremes, tinted greys and
   color-only meaning.
8. **Depth and images:** check light direction, shadow purpose, asset sizing and
   text contrast over images.
9. **States and finish:** check empty/loading/error, focus, borders, accents and
   consistency.

Deliver findings by severity, with evidence and a specific fix. Never report
only "make it pop" or "improve spacing."

## Fast Decision Tables

These are defaults for a project without an established system. Adapt them to
the product's density and brand.

### Spacing and sizing scale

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

### Type scale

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

### Text hierarchy

| Level | Color | Weight | Size |
| --- | --- | --- | --- |
| Primary | Darkest neutral | 400-700 as needed | Body or larger |
| Secondary | Mid grey | 400-500 | Same or one step smaller |
| Tertiary | Light grey | 400 | One or two steps smaller |

Two weights usually suffice: 400/500 for normal text and 600/700 for emphasis.
Avoid weights below 400 for small UI text.

### Line-height

| Font size | Line-height |
| --- | --- |
| 12-14px | 1.5-1.7 |
| 16-18px | 1.5-1.6 |
| 20-24px | 1.4-1.5 |
| 30-36px | 1.2-1.3 |
| 48px+ | 1.0-1.1 |

Use taller line-height for long lines and small text; shorter for large
headlines. Unitless values scale correctly.

### Color palette structure

| Role | Families | Shades | Notes |
| --- | --- | --- | --- |
| Neutrals | 1 grey family, optionally tinted | 8-10 | Text, surfaces, borders, panels |
| Primary | 1-2 families | 5-10 each | Primary actions, active navigation, brand |
| Semantic | Success, warning, danger, info | 5-10 each | Use sparingly, always with a non-color cue |
| Categorical | As needed | 5-10 each | Charts, calendars, tags; prefer contrast and patterns too |

### Elevation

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

### Contrast minimums

- Normal text: 4.5:1.
- Large text (about 24px regular or 18.66px bold): 3:1.
- Essential UI boundaries and graphical objects: 3:1.
- Focus indicators: clearly visible against adjacent colors; do not rely on the
  browser default if it disappears on your surface.
- These are minimums. Body text usually benefits from more contrast, not less.

### Radius and personality

| Radius | Feel | Use |
| --- | --- | --- |
| 0 | Serious, formal, editorial | Brand that wants precision or print-like rigor |
| Small (2-6px) | Neutral, professional | Most productivity and enterprise UI |
| Medium (8-12px) | Friendly, modern | Consumer apps, cards, inputs |
| Large (16px+) | Playful, soft | Lifestyle, education, playful brands |

Choose one radius language and apply it consistently. Pills are a separate
language; do not mix them with square cards without intent.

### Action hierarchy

| Level | Treatment | Count |
| --- | --- | --- |
| Primary | Solid, high-contrast background | At most one per view |
| Secondary | Outline or lower-contrast fill | A few |
| Tertiary | Link-style, quiet | A few, often in overflow |
| Destructive | Depends on context | Usually secondary until confirmed |

Destructive does not mean "big red primary." If it is not the main action, style
it as secondary or tertiary and confirm in a dialog where it becomes primary.

## Reference Routing

The references follow the book's parts, then add review and application material.

| Book part | Reference |
| --- | --- |
| Starting from Scratch | [Process and personality](references/process-and-personality.md) |
| Hierarchy is Everything | [Hierarchy](references/hierarchy.md) |
| Layout and Spacing | [Layout and spacing](references/layout-and-spacing.md) |
| Designing Text | [Typography](references/typography.md) |
| Working with Color | [Color](references/color.md) |
| Creating Depth | [Depth](references/depth.md) |
| Working with Images | [Images](references/images.md) |
| Finishing Touches | [Finishing touches](references/finishing-touches.md) |
| Leveling Up | [Leveling up](references/leveling-up.md) |
| Applied review procedure | [Audit playbook](references/audit-playbook.md) |
| Applied component patterns | [Component recipes](references/component-recipes.md) |
| Applied design-system governance | [Design system contract](references/design-system-contract.md) |

Read a reference when its topic is the current bottleneck:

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
| [Component recipes](references/component-recipes.md) | Building a common surface such as an app shell, page header, form, table, card, modal, dashboard, auth screen, settings page or marketing section. |
| [Design system contract](references/design-system-contract.md) | Defining token ownership, adding a component pattern, resolving a skill/theme conflict or preventing design-system drift. |

Load only the references needed for the current step. Resolve all paths relative
to this skill's directory.

## Expected Output

For a build request, deliver:

- The implemented UI, or a concrete design specification if implementation is
  out of scope.
- The hierarchy map: what is primary, secondary and tertiary, and why.
- The token decisions: spacing, type, color, radius and elevation values.
- The state inventory: empty, loading, error, success, long content, hover,
  focus, active, selected and disabled where relevant.
- Verification notes: widths, themes, content cases and checks performed.

For a review request, deliver:

- A prioritized findings table with severity, evidence, specific fix and
  reference.
- The three highest-leverage changes first.
- What is already working, briefly and specifically.
- What could not be assessed, and why.

Do not present subjective preference as a defect. Tie every finding to a user
consequence: attention, readability, grouping, contrast, discoverability,
consistency or effort.

## Verification and Completion

A design change is not complete until the relevant checks pass.

- **Squint test:** blur or step back. The intended primary element wins; groups
  are distinguishable.
- **Grayscale test:** remove color. Hierarchy, grouping and affordances still
  read.
- **Width test:** inspect around 400px, 768px, 1280px and a wide desktop. No
  accidental horizontal scroll, clipped text or absurdly wide reading lines.
- **Content test:** short, typical, long, empty, loading, error and partial data.
  No layout depends on perfect sample content.
- **Type test:** line length, wrapping, truncation, baseline alignment, numbers
  aligned right, headings not orphaned.
- **Contrast test:** normal text at least 4.5:1, large text and essential UI at
  least 3:1. Focus visible. Color never the only signal.
- **Consistency test:** every spacing, type, radius, border and shadow value
  comes from a system; no unexplained one-offs.
- **State test:** hover, focus-visible, active, selected, disabled and destructive
  confirmation all exist and are visually distinct.
- **Image test:** correct aspect ratio, no distortion, no upscaled small icons,
  no downscaled dense screenshots, text remains readable over every image.
- **Dark mode test:** surfaces, borders, text and shadows remain distinguishable;
  elevation is not communicated by shadow alone.
- **Semantics test:** visual hierarchy does not break heading order, labels,
  accessible names or keyboard flow.
- **Project checks:** run the checks required by the project's verification
  rules. For skill-only maintenance, run `npm run check:agents` from the project
  root.

If a check cannot be performed, say which one and why. Static code review is not
visual verification; a screenshot is not an accessibility audit.

## Failure and Recovery

- **The request is vague ("make it look better").** Ask for the user, job and
  primary action if unknown; otherwise audit hierarchy and spacing first. Do not
  start by changing colors.
- **No browser or screenshot access.** Review the code and design tokens, state
  the limitation, and describe the visual checks that remain unverified.
- **Existing design system conflicts with this guidance.** Follow the project's
  tokens and components. Use this skill to choose among allowed options, not to
  bypass them.
- **Accessibility conflicts with the intended look.** Fix the function first.
  Flip the contrast, rotate the hue toward a brighter color, add a non-color cue,
  or reduce the amount of colored surface. Do not ship unreadable text.
- **Too many problems to fix.** Order: hierarchy, grouping/spacing, readability,
  contrast, state coverage, depth, decoration. Stop polishing details while the
  structure is unresolved.
- **The design still feels flat after following the rules.** Check personality,
  contrast/weight balance, elevation purpose, empty states and finishing touches.
  Add meaning before adding ornament.
- **A grid or breakpoint fights the content.** Give the component a max-width or
  fixed width; let the surrounding layout flex. Do not shrink a component below
  its optimal size while space is available.
- **A color palette looks muddy.** Increase saturation as lightness moves away
  from 50%; rotate hue slightly toward a brighter or darker hue; tint greys
  intentionally. Recheck contrast.

## Example Requests

- "Design a settings page for this app." Frame the user jobs, choose one primary
  action per section, build a narrow form with grouped fields, use the project's
  tokens, add save/cancel states, verify at 400px and desktop.
- "Why does this dashboard look so noisy?" Audit hierarchy first: too many
  equal-weight cards, too many accents, labels louder than data, no single
  focus. De-emphasize, group and reduce before changing the palette.
- "Pick a type scale and palette for a calm fintech product." Choose a neutral
  sans, a blue or teal primary, warm-tinted greys if the brand is warmer, a
  9-step palette, and a 12-72px type scale; verify contrast and states.
- "Review this empty state." Check whether it explains the value, shows a clear
  primary action, hides irrelevant chrome and uses an intentional image or
  illustration rather than a blank panel.

## Attribution

Principles, examples and numeric starting points are distilled from
*Refactoring UI* by Adam Wathan and Steve Schoger. This skill re-expresses them
for agent use and adds review procedures, decision tables and component recipes.
It does not reproduce the book's text or figures. Accessibility thresholds are
stated against WCAG 2.2 AA and should be verified with a current contrast tool.
