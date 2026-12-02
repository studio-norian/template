# Audit Playbook

A structured procedure for reviewing an existing interface, a screenshot, a pull
request or a vague "make it look better" request. Use it after reading
[the core workflow](../SKILL.md); load the topic reference for any finding
that needs deeper guidance.

## Inputs and Evidence

Collect as much as possible before judging:

- The user, job and primary action of the screen.
- Screenshots at roughly 400px, 768px, 1280px and a wide desktop.
- Light and dark themes, if supported.
- Real or realistic content: short, typical, long, empty, loading, error and
  partial data.
- Interactive states: hover, focus, active, selected, disabled.
- The existing design tokens, component library and brand constraints.
- Platform conventions and accessibility requirements.

If a screenshot is the only evidence, say so. A static image cannot prove
keyboard behavior, focus order, loading behavior or responsive correctness.

## Severity

Use consistent severity so the report drives action.

| Severity | Meaning | Examples |
| --- | --- | --- |
| Blocker | Prevents use or fails a hard requirement | Unreadable text, invisible focus, broken layout at a supported width, color-only error |
| Major | Slows comprehension or makes the primary task unclear | No hierarchy, two primary actions, ambiguous form grouping, unreadable line length |
| Minor | Noticeable polish issue with limited task impact | Inconsistent radius, weak empty state, heavy border |
| Nit | Preference or micro-detail | 1px alignment, optional accent tweak |

Do not inflate nits into blockers. Do not bury a contrast failure among cosmetic
notes.

## Pass 0: Context

Before looking at pixels, answer:

- Who is the user and what are they trying to do?
- What is the one primary action?
- What information is essential, supporting and optional?
- What constraints exist: brand, platform, density, accessibility, existing
  components?
- What states does this screen have?

A beautiful screen that emphasizes the wrong action is a failed design.

## Pass 1: First Impression and Squint Test

Look at the screen for five seconds, then look away. Answer:

- What did you notice first? Was it the intended primary element?
- What did you notice second?
- Did anything feel noisy, empty, cramped or unfinished?
- Squint or blur the screen. Do the intended groups and hierarchy survive?

Record the first impression before analyzing. It is data about what the visual
system communicates before conscious reading.

## Pass 2: Grayscale Test

Remove color mentally, with a grayscale filter, or by desaturating a screenshot.

- Does the hierarchy still work?
- Are interactive elements still distinguishable?
- Are selected, error and success states still understandable without hue?
- Does the design rely on color to create emphasis it has not earned through
  size, weight or spacing?

If the screen collapses in grayscale, fix hierarchy and contrast before
adjusting the palette.

## Pass 3: Hierarchy

Read [hierarchy](hierarchy.md).

- Inventory every element and rank it primary, secondary, tertiary or
  decorative.
- Compare the rank to the visual weight. Does the visual winner match the
  intended winner?
- Is there exactly one primary action? If not, should the screen split or should
  one action be demoted?
- Are labels louder than the data they describe?
- Are icons heavier than adjacent text?
- Are inactive navigation items still competing with the active one?
- Are headings large because of semantics rather than visual need?
- Is any destructive action styled as the main action without cause?
- Does the screen survive the squint test?

Typical fixes:

- De-emphasize competitors before adding emphasis to the target.
- Reduce the number of font weights, colors and accents in use.
- Combine or remove labels.
- Demote secondary buttons to outline or link treatments.
- Remove backgrounds, borders or shadows from supporting regions.

## Pass 4: Layout and Spacing

Read [layout and spacing](layout-and-spacing.md).

- Is the page cramped, too empty, or stretched to fill the canvas?
- Do margins, paddings and gaps come from a scale, or are they arbitrary?
- Are adjacent scale values at least roughly 25% apart?
- Is the reading or form width appropriate, or does it span the full screen?
- Does the layout use fixed widths where content has an optimal size and fluid
  widths only where scaling is desired?
- Does any element get narrower on a medium screen than on a large one?
- Does any element shrink below its usable size while space is available?
- Are related elements closer to each other than to unrelated elements?
- Do labels and inputs read as a group? Do sections read as separate groups?
- Does the layout work at 400px, 768px, 1280px and wide desktop?
- Is density deliberate, or is the screen simply cramped?

Typical fixes:

- Start with too much space, then remove.
- Snap values to the spacing scale.
- Set a max-width on prose, forms and cards.
- Replace percentage sizing with fixed or max-width sizing where appropriate.
- Increase space between groups before adding borders.
- Fix the medium-screen inversion with `max-width` and min-width rules.

## Pass 5: Typography

Read [typography](typography.md).

- Does every text style map to a constrained type scale?
- Are there arbitrary sizes, fractional sizes or `em` compounding?
- Is body line length roughly 45-75 characters?
- Is line-height appropriate for the size and measure?
- Are mixed font sizes on one line baseline-aligned?
- Are body paragraphs left-aligned? Are numbers right-aligned?
- Are links appropriately emphasized for their context?
- Do headings have enough space above and not too much below?
- Are long headings, long words and translations handled?
- Is letter-spacing adjusted only where it helps?
- Is the font legible at 12-14px, or is it a display face used too small?

Typical fixes:

- Replace arbitrary sizes with scale steps.
- Cap prose at 60-75ch or 20-35em.
- Increase line-height for long lines and small text; decrease it for headings.
- Remove link color from link-heavy UI; add underline/focus.
- Use `font-variant-numeric: tabular-nums` and right alignment for numeric
  columns.
- Shorten centered copy instead of forcing multi-line centering.

## Pass 6: Color and Contrast

Read [color](color.md).

- Does every color have a role, or is color decorative?
- Is there a full grey scale, or only one or two greys?
- Are primary and semantic families defined with multiple shades?
- Do light and dark shades look washed out or muddy?
- Are greys intentionally warm, cool or neutral?
- Does normal text meet 4.5:1 and large text 3:1?
- Do essential UI boundaries and focus indicators meet 3:1?
- Is white text on a colored background creating unwanted emphasis?
- Is grey text used on a colored background?
- Does any state rely on color alone?
- Does the chart or status design work in grayscale?

Typical fixes:

- Flip white-on-color to dark-on-light tint where appropriate.
- Hand-pick secondary text from the background hue.
- Increase saturation at the ends of a scale.
- Rotate hue slightly toward a brighter color to gain contrast without white.
- Add icons, labels or patterns to semantic states.
- Replace low-contrast borders with a darker border or a background change.

## Pass 7: Depth and Images

Read [depth](depth.md) and [images](images.md).

- Is there a consistent light source?
- Do raised elements have a light top edge and a shadow below?
- Do inset elements have a shadow above and a light bottom edge?
- Are shadows purposeful, or decorative?
- Does elevation match importance? Is a modal higher than a dropdown?
- Are there too many shadow levels or one shadow everywhere?
- Do shadows look dirty or haloed?
- Does dark mode still communicate depth?
- Are icons used at their intended size?
- Are screenshots readable at their display size?
- Is text over images readable across the whole image?
- Do user images have fixed containers and a boundary against bleed?
- Are overlapping images separated by a consistent gap?

Typical fixes:

- Reduce shadow alpha, tint it to the surface, or use two-part shadows.
- Remove shadows from flat surfaces; use a background difference.
- Increase elevation for modals and decrease it for buttons.
- Replace upscaled icons with larger drawings or enclosed badges.
- Add an overlay, lower image contrast, colorize or add a soft text shadow.
- Use `object-fit: cover` and an inner shadow for user images.

## Pass 8: States, Consistency and Finish

Read [finishing touches](finishing-touches.md).

- Are empty, loading, error, success, partial and long-content states designed?
- Is the empty state a priority with value, illustration and a primary action?
- Are irrelevant tabs/filters hidden when there is no content?
- Do hover, focus-visible, active, selected and disabled states exist and differ?
- Is the focus ring visible on every surface?
- Are there too many borders? Can background, shadow or spacing replace them?
- Are accent borders and background decoration used with restraint?
- Do custom controls preserve native semantics and keyboard behavior?
- Are icons, radii, shadows and spacing consistent across similar components?
- Does the design have a personality, or is it generic?
- Is there one intentional detail that elevates the screen without competing?

Typical fixes:

- Add the missing states before polishing the default state.
- Replace borders with background differences or spacing.
- Add one accent border or background treatment, not five.
- Replace default bullets, links or form controls with deliberate treatments.
- Give empty states a clear call to action and hide dead chrome.

## Symptom to Fix

Use this table to jump to the likely cause. Always confirm with the relevant
pass; the same symptom can have more than one cause.

| Symptom | Likely cause | First fix | Reference |
| --- | --- | --- | --- |
| Everything competes | No hierarchy; too many equal weights | Rank elements; de-emphasize secondary and tertiary | [Hierarchy](hierarchy.md) |
| Primary action unclear | Multiple primaries or low contrast | One solid primary; demote the rest | [Hierarchy](hierarchy.md) |
| Looks cramped | Not enough space; groups too close | Start with too much space; snap to scale; increase group gaps | [Layout](layout-and-spacing.md) |
| Looks empty or unfinished | Content too narrow; no supporting detail; weak state | Use columns, max-widths and intentional empty states | [Layout](layout-and-spacing.md), [Finishing](finishing-touches.md) |
| Text hard to read | Long lines, tight line-height, low contrast | Cap measure; raise line-height; check contrast | [Typography](typography.md), [Color](color.md) |
| Looks flat | No depth cues or personality | Add meaningful elevation, overlap or accent | [Depth](depth.md), [Finishing](finishing-touches.md) |
| Looks generic | Default components; no personality | Choose font/radius/color; supercharge defaults | [Process](process-and-personality.md), [Finishing](finishing-touches.md) |
| Colors muddy or washed out | Saturation collapse at lightness extremes | Increase saturation; rotate hue slightly | [Color](color.md) |
| Shadows dirty | Too dark, too blurred or untinted | Lower alpha; tint; use two-part shadow | [Depth](depth.md) |
| Icons too loud | Surface area outweighs text | Soften color, reduce size or use outline | [Hierarchy](hierarchy.md) |
| Buttons all equal | No action hierarchy | Primary/secondary/tertiary | [Hierarchy](hierarchy.md) |
| Labels dominate | Naive label:value layout | Remove, combine or de-emphasize labels | [Hierarchy](hierarchy.md) |
| Too many borders | Border-first separation | Use shadow, background or spacing | [Finishing](finishing-touches.md) |
| Empty state boring | Treated as an afterthought | Add value, illustration and CTA; hide chrome | [Finishing](finishing-touches.md) |
| Grid fights content | Fluid columns on fixed-size content | Fixed sidebar; max-width for cards/forms | [Layout](layout-and-spacing.md) |
| Mobile headline huge | `em` scaling preserves desktop ratio | Independent sizes per breakpoint | [Typography](typography.md) |
| Form fields confuse | Ambiguous spacing between label/input/group | More space around groups than within | [Layout](layout-and-spacing.md) |
| Table hard to scan | Left-aligned numbers; no hierarchy | Right-align numbers; tabular figures; combine columns | [Typography](typography.md), [Finishing](finishing-touches.md) |
| Text over image unreadable | Image dynamic range | Overlay, lower contrast, colorize or text shadow | [Images](images.md) |
| User images break layout | Intrinsic sizing | Fixed container and `object-fit: cover` | [Images](images.md) |
| Dark mode looks wrong | Mechanical inversion; shadows disappear | Retune surfaces, borders and elevation | [Color](color.md), [Depth](depth.md) |

## Scorecard

Use this only when a comparable score is useful. It is a communication tool, not
a certification.

Score each dimension 1-5:

| Score | Meaning |
| --- | --- |
| 1 | Broken or absent |
| 2 | Present but consistently weak |
| 3 | Competent; noticeable gaps |
| 4 | Strong; minor gaps |
| 5 | Excellent; deliberate and consistent |

Dimensions:

1. Hierarchy and focus.
2. Layout and spacing.
3. Typography and readability.
4. Color and contrast.
5. Depth and imagery.
6. States and feedback.
7. Consistency and system adherence.
8. Accessibility beyond visuals.
9. Personality and finish.

A total score is less useful than the profile. A screen with a 5 in color and a
1 in hierarchy is still failing.

## Output Template

```markdown
## Design review: <screen>

**Context:** <user, job, primary action, constraints>
**Evidence:** <screenshots, widths, themes, states reviewed>

### What works
- <specific strength>

### Findings

| # | Severity | Finding | Evidence | Fix | Reference |
| --- | --- | --- | --- | --- | --- |
| 1 | Blocker | <finding> | <what/where> | <specific change> | <topic> |

### Top three changes
1. <highest-leverage change>
2. <second>
3. <third>

### Not assessed
- <check that could not be performed and why>
```

Keep findings concrete. "Spacing is inconsistent" is weaker than "The gap
between the label and input is 16px, the same as between fields; reduce the
label gap to 4px and raise the field gap to 24px."

## Audit Completion

- [ ] Context and evidence are stated.
- [ ] Every finding has a severity, location and specific fix.
- [ ] Findings are ordered by user impact, not by personal preference.
- [ ] At least one check covers grayscale and one covers narrow width.
- [ ] Contrast claims are measured, not guessed.
- [ ] Interaction and state findings are distinguished from static-image
      observations.
- [ ] The report names what could not be assessed.
- [ ] The top three changes are clear enough to act on immediately.

## Related References

- [Hierarchy](hierarchy.md)
- [Layout and spacing](layout-and-spacing.md)
- [Typography](typography.md)
- [Color](color.md)
- [Depth](depth.md)
- [Images](images.md)
- [Finishing touches](finishing-touches.md)
- [Component recipes](component-recipes.md)
