# Color

Covers the "Working with Color" part of *Refactoring UI*: HSL, palette
structure, shade generation, saturation, tinted greys, accessible color and
color-independent communication.

Read this when:

- Choosing a palette for a new product or feature.
- A color looks muddy, washed out or artificially neon.
- Contrast fails or white-on-color looks heavy.
- You need semantic success/warning/danger colors.
- Greys feel cold, warm, flat or disconnected from the brand.
- A chart or status relies on color alone.

## 1. Use HSL, not hex, for reasoning

Hex and RGB are common on the web, but they are not useful for reasoning about
color. Colors that look related can have completely different hex values.
HSL represents color using attributes the eye perceives:

- **Hue** is the position on the color wheel. 0° is red, 120° is green, 240° is
  blue. It is what lets us call two different colors "blue."
- **Saturation** is how colorful or vivid a color is. 0% is grey; 100% is
  vibrant.
- **Lightness** is how close a color is to black or white. 0% is black, 100% is
  white, 50% is the pure color at that hue.

```css
color: hsl(220 80% 55%);
```

Without saturation, hue is irrelevant: rotating hue at 0% saturation does not
change the color.

### HSL vs HSB

Do not confuse HSL with HSB/HSV:

- In HSB, 0% brightness is always black.
- 100% brightness is white only when saturation is 0%.
- At 100% saturation, 100% HSB brightness equals 100% saturation and 50%
  lightness in HSL.

Design tools often use HSB; browsers understand HSL. If you design in HSB,
translate deliberately rather than copying the numbers.

Modern CSS also offers perceptual spaces such as OKLCH. If the project uses
them, keep the same principles: reason in terms of hue, chroma/saturation and
lightness, and verify contrast numerically.

### Agent procedure

- Define palette colors in HSL or the project's token format.
- Keep a family's hue consistent unless rotating hue is a deliberate shade
  technique.
- Adjust saturation and lightness independently to see what changed.
- Convert to hex only at the token boundary if the platform requires it.

### Failure modes

- Choosing colors by hex code and wondering why the family looks incoherent.
- Using HSB values in CSS and getting different colors.
- Rotating hue at 0% saturation and expecting a change.

## 2. You need more colors than you think

A five-color palette generator produces attractive swatches, not a working
system. Real interfaces need many roles and many shades.

### Greys

Text, backgrounds, panels, borders, dividers, disabled states and form controls
are mostly grey. Three or four shades are not enough; you will quickly want
something darker than shade 2 but lighter than shade 3.

Use **8-10 greys**. That is enough to avoid compromise without wasting time
choosing between shade 77 and shade 78. True black often looks unnatural; start
with a very dark grey and work up to white in steady increments.

### Primary colors

Most products need one, maybe two colors for primary actions, active navigation
and brand emphasis. These determine the overall look. Like greys, they need a
range of 5-10 lighter and darker shades:

- Ultra-light shades work as tinted backgrounds for alerts or selected rows.
- Mid shades work as button backgrounds.
- Dark shades work as text or hover states.

### Accent colors

Every product needs a few accents for communicating meaning:

- Red for destructive actions or errors.
- Yellow/amber for warnings.
- Green for success or positive trends.
- Blue/teal for information.
- Additional hues for categorization: chart lines, calendar events, tags,
  project labels.

Accent colors need multiple shades too, even if used sparingly. A complex UI may
need as many as ten color families with 5-10 shades each.

### Palette structure

| Role | Families | Shades | Notes |
| --- | --- | --- | --- |
| Neutrals | 1 grey family, optionally tinted | 8-10 | Text, surfaces, borders |
| Primary | 1-2 | 5-10 each | Actions, active state, brand |
| Success | 1 | 5-10 | Positive state, always with icon/text |
| Warning | 1 | 5-10 | Caution, always with icon/text |
| Danger | 1 | 5-10 | Errors, destructive, always with icon/text |
| Info | 1 | 5-10 | Neutral notices |
| Categorical | As needed | 5-10 each | Charts, calendars, tags |

### Failure modes

- A palette of five colors and no usable border or secondary-text grey.
- One blue with no light tint for selected rows or alerts.
- A red used for both errors and decoration, making errors ambiguous.
- Ten accent colors used at full saturation everywhere.

## 3. Define your shades up front

Do not use CSS preprocessor `lighten()` or `darken()` to create shades on the
fly. That is how you end up with 35 slightly different blues that all look the
same. Define a fixed set of shades before designing.

### Choose the base color first

Pick the middle color of the scale. For primary and accent colors, a good rule
of thumb is a shade that would work as a button background. There is no
scientific rule such as "start at 50% lightness"; every hue behaves differently,
so use your eyes.

### Find the edges

Pick the darkest and lightest shades next:

- The darkest shade is usually reserved for text.
- The lightest shade is often used to tint a background.

A simple alert component combines both use cases, so it is a good test surface
for choosing the edges. Keep the same hue as the base and adjust saturation and
lightness until the alert looks right.

### Fill the gaps

For most projects, you need at least five shades per color and closer to ten if
you do not want to feel constrained. Nine is a good number because it divides
easily:

- 900 = darkest.
- 500 = base.
- 100 = lightest.

Then:

1. Pick 700 and 300 as the perfect compromises between their neighbors.
2. This creates holes at 800, 600, 400 and 200.
3. Fill each hole the same way.

The result is a balanced set with enough options without being limiting.

### Greys

With greys, the base color matters less. Start at the edges and fill in:

- Darkest grey: the darkest text in the project.
- Lightest grey: a subtle off-white background.
- Fill the middle until every surface, border and text role has a shade.

### It is not a science

A systematic approach gets you started, but do not be afraid to tweak. Once
colors are used in real designs, you will want to adjust saturation or make a
shade lighter or darker. Trust your eyes, not the numbers.

Avoid adding new shades too often. If you are not disciplined about limiting the
palette, you might as well have no color system.

### Agent procedure

1. Decide the color families and roles.
2. For each family, choose a base that works as a button background.
3. Choose the darkest and lightest shades in context.
4. Fill 700/300, then 800/600/400/200.
5. Name the tokens consistently, for example `primary-500`, `neutral-200`.
6. Test the family on an alert, a button, a selected row and body text.
7. Adjust by eye, then lock the palette.

### Failure modes

- Generating shades with `lighten(10%)` at runtime.
- A "palette" with only 500-level colors.
- A darkest shade that is pure black and looks harsh.
- A lightest shade that is pure white and cannot be distinguished from the page.
- Adding a new shade for every component.

## 4. Do not let lightness kill saturation

In HSL, as a color gets closer to 0% or 100% lightness, the impact of saturation
weakens. The same saturation at 50% lightness looks more colorful than at 90%
lightness.

If you want lighter and darker shades to avoid looking washed out, increase
saturation as lightness moves away from 50%.

### Perceived brightness

Not all hues look equally light at the same HSL lightness. Yellow at 50%
lightness looks much lighter than blue at 50% lightness. Every hue has an
inherent perceived brightness due to how the eye works.

You can estimate perceived brightness from RGB components (0-255):

```text
brightness = sqrt(0.299 r² + 0.587 g² + 0.114 b²) / 255
```

The curve around the color wheel is not linear. There are local minima around
red, green and blue, and local maxima around yellow, cyan and magenta.

### Changing brightness by rotating hue

Normally you lighten or darken a color by adjusting lightness. That works, but
it also moves the color toward white or black, reducing its intensity.

Because different hues have different perceived brightness, you can also change
brightness by rotating hue:

- To make a color lighter, rotate toward the nearest bright hue: 60° (yellow),
  180° (cyan) or 300° (magenta).
- To make a color darker, rotate toward the nearest dark hue: 0° (red), 120°
  (green) or 240° (blue).

This is especially useful for a light color such as yellow. By rotating toward
orange as you decrease lightness, darker shades feel warm and rich instead of
dull and brown.

Use this in small doses. Do not rotate more than about 20-30° or it will look
like a different color instead of a lighter or darker version. You can combine
rotation with lightness changes.

### Agent procedure

- Check the saturation of the extremes; nudge it up as lightness moves away from
  50%.
- For a color that is already at 100% saturation, use hue rotation to gain
  brightness or darkness.
- Keep rotation within 20-30° of the original hue.
- Test the scale as a set, not each swatch in isolation.
- Recheck contrast after any hue rotation.

### Failure modes

- Pale tints that look grey because saturation was not increased.
- Dark shades that look black rather than colored.
- A yellow scale that turns brown at the dark end.
- Rotating a blue 60° and calling it "a darker blue."

## 5. Greys do not have to be grey

True grey has 0% saturation. Many colors we perceive as grey are actually
saturated. That saturation is what makes some greys feel cool and others feel
warm.

### Color temperature

If you want cool greys, saturate them with a bit of blue. If you want warmer
greys, saturate them with a bit of yellow or orange.

| Temperature | Tint | Effect |
| --- | --- | --- |
| Cool | Blue | Technical, calm, clean, slightly clinical |
| Warm | Yellow/orange | Human, editorial, comfortable, softer |
| Neutral | Very low saturation | Utilitarian, quiet, can feel flat |
| Brand-tinted | Primary hue | Cohesive, distinctive, can overwhelm |

Maintain a consistent temperature across the scale. If you increase saturation
for the middle shades, increase it for the lighter and darker shades too, or
they will look washed out compared to the mid-tones.

How much to saturate is a judgment call. A little tips the temperature; a lot
makes the interface lean strongly in one direction.

### Agent procedure

- Choose a temperature that matches the personality.
- Tint the entire grey scale, not just the background.
- Increase saturation at the extremes to keep the temperature consistent.
- Test the grey against the primary color; they should feel related.
- Keep text contrast high enough; tinting can reduce perceived contrast.

### Failure modes

- Pure neutral greys that feel disconnected from a warm brand.
- Blue-tinted greys in a warm, organic product.
- Light greys that look dirty because the tint is too strong.
- Inconsistent temperature between panels and page background.

## 6. Accessible color does not have to be ugly

WCAG 2.2 AA recommends:

- **4.5:1** contrast for normal text.
- **3:1** for large text. Large text is about 24px regular or 18.66px bold
  (18pt/14pt).
- **3:1** for essential UI component boundaries and graphical objects.
- A visible focus indicator that contrasts with adjacent colors.

For dark text on a light background, meeting these ratios is usually easy. It
gets harder with color.

### Flipping the contrast

White text on a colored background often requires a very dark background to
reach 4.5:1. That can create hierarchy problems: the element becomes heavy and
grabs attention even when it is not supposed to.

Instead of light text on a dark colored background, use dark colored text on a
light colored background. The color is still present, but it is less
in-your-face and does not compete with other actions.

| Approach | Result | Use |
| --- | --- | --- |
| White on saturated dark color | High impact, hard to keep quiet | Primary buttons, strong alerts |
| Dark text on light tint | Softer, easier to balance | Secondary buttons, badges, panels |
| White on mid color | Often fails contrast | Avoid unless verified |
| Grey on color | Often muddy | Hand-pick from the hue instead |

### Rotating the hue for colored text on color

Colored text on a colored background is harder still. If you simply adjust
lightness and saturation, you may need to get very close to white to meet
contrast.

Because some hues are brighter than others, rotate the text hue toward a
brighter color such as cyan, magenta or yellow. This can increase contrast while
keeping the text colorful. Keep the rotation subtle enough that the text still
belongs to the palette.

### Agent procedure

- Measure contrast with a tool, not by eye.
- Try flipping the contrast before darkening the background further.
- For secondary text on a colored panel, hand-pick a same-hue color and verify.
- For colored text on color, try a small hue rotation toward a brighter hue.
- Check hover, focus, disabled and selected states, not just the default.
- Do not use opacity on white text over images; it is hard to control.

### Failure modes

- A brand blue background with white text at 3.2:1 and calling it accessible.
- Secondary text that looks disabled because it is too close to the background.
- A red error text on a red tint that fails contrast.
- Focus rings that disappear on the primary button.
- Using color alone to indicate an error or required field.

## 7. Do not rely on color alone

Color enhances information and makes it easier to understand, but some users
cannot distinguish certain hues. Never use color as the only carrier of meaning.

### Status and metrics

A metric card that uses red for "down" and green for "up" fails for red-green
colorblind users. Add an icon, arrow, sign, label or pattern.

### Charts

If every trend line has a different color, colorblind users may not be able to
tell them apart. Use contrast, line style, markers, direct labels or patterns in
addition to hue. It is much easier to distinguish light from dark than two
similar hues.

### Forms and states

- Error: color plus icon, text and `aria-invalid`.
- Required: label text or symbol, not just red.
- Selected: background plus checkmark, border or weight.
- Success: color plus icon and message.

### Agent procedure

- Ask what happens if the user sees the screen in grayscale.
- Add a non-color cue to every semantic color.
- Use text labels for status, not just dots.
- Use patterns or direct labels for chart series.
- Test with a colorblind simulator when possible.

### Failure modes

- Red/green dots with no labels.
- A chart with eight hues and no other differentiation.
- An input border that turns red without an error message.
- A selected tab indicated only by a blue underline.

## Color Checklist

- [ ] Palette colors are defined in HSL or a reasoned perceptual format.
- [ ] There are 8-10 greys, a primary family and semantic accents.
- [ ] Each family has 5-10 shades defined up front.
- [ ] Shades at the extremes have enough saturation to avoid washing out.
- [ ] Hue rotation, if used, stays within about 20-30°.
- [ ] Greys have a deliberate temperature and consistent tint.
- [ ] Normal text meets 4.5:1; large text and UI boundaries meet 3:1.
- [ ] Focus states are visible on every surface.
- [ ] Color is never the only signal for status, error, selection or category.
- [ ] Dark mode has been checked separately, not inverted mechanically.

## Related References

- [Hierarchy](hierarchy.md) for using color as emphasis without noise.
- [Typography](typography.md) for text contrast in context.
- [Depth](depth.md) for color as a depth cue in flat designs.
- [Audit playbook](audit-playbook.md) for a contrast and palette review.
