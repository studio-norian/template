# Typography

Covers the "Designing Text" part of *Refactoring UI*: type scales, font choice,
line length, baseline alignment, line-height, links, alignment and
letter-spacing.

Read this when:

- The UI uses too many font sizes or arbitrary sizes.
- Text is hard to read at a given width.
- Headings look disconnected from the text they introduce.
- Links are too loud or invisible.
- Numbers in tables do not line up.
- All-caps labels look cramped or illegible.
- A typeface feels wrong for the product's personality.

## 1. Establish a type scale

Most interfaces use too many font sizes. Without a rigid system, it is common to
find every pixel value from 10px to 24px somewhere in the UI. This causes:

1. Annoying inconsistencies between screens.
2. Slow decisions every time new text is added.

A type scale constrains the options and speeds up the work.

### Linear scales do not work

Just like spacing, a linear type scale fails because the relative difference
matters:

- 12px to 13px is a meaningful jump at small sizes.
- 46px to 48px is barely perceptible at large sizes.

Small jumps belong at the bottom of the scale; large jumps belong at the top.

### Modular scales and their limits

A modular scale multiplies a base size by a fixed ratio, such as 4:5 (major
third), 2:3 (perfect fifth) or 1:1.618 (golden ratio). Starting at 16px with a
4:5 ratio produces 20px, 25px, 31.25px, 39.06px, 48.83px and so on.

Problems:

- **Fractional values.** Browsers round subpixels differently, causing
  off-by-one rendering differences. Round the values yourself if you use this.
- **Not enough sizes.** A rounded 3:4 scale gives 12, 16, 21, 28px. In interface
  design you will want a size between 12 and 16, and another between 16 and 21.
  A tighter ratio approaches hand-picking anyway.

### Hand-crafted scale

For interface design, pick values by hand. You avoid subpixel rounding and
control exactly which sizes exist. A practical scale:

`12, 14, 16, 18, 20, 24, 30, 36, 48, 60, 72`

It aligns with a 16px-based spacing system and covers most interface roles. It
is constrained enough to speed decisions but not so limited that a useful size
is missing.

| Size | Role |
| --- | --- |
| 12px | Caption, metadata, dense table text |
| 14px | Secondary body, table cells, helper text |
| 16px | Default body and control text |
| 18px | Lead paragraph, large body |
| 20px | Small section title, large control text |
| 24px | Section title, card title |
| 30px | Page title |
| 36px | Large page title |
| 48px | Display |
| 60px | Large display |
| 72px | Hero display |

### Avoid `em` for the scale

`em` is relative to the current element's font size. Nested elements compound:

```css
/* Parent font-size: 1.25em => 20px */
/* Child font-size: .875em => 17.5px, not a value in the scale */
```

Use `px` or `rem` for type sizes. `rem` is relative to the root, so it remains
predictable and respects user font-size preferences. If you use `em` for spacing
inside a component, understand that it compounds with the current font size.

### Responsive type

Do not scale the whole scale by a percentage. Choose sizes per role and
breakpoint:

- Body may stay 16px on mobile and desktop.
- A 48px display may become 36px or 30px on mobile.
- A 30px page title may become 24px on mobile.
- Captions may stay 12-14px; do not shrink below legibility.

### Agent procedure

- Choose the scale before styling individual screens.
- Map every text style to a role and a scale value.
- Use `rem` for sizes and unitless line-heights.
- If a design needs a size not in the scale, ask whether a role is missing; add
  it deliberately rather than using a one-off.
- Test long headings at 320-400px.

### Failure modes

- A different font size for every card because each was designed alone.
- A 13px body because 14px felt slightly large on one screen.
- A mobile headline still at desktop size because it uses `em`.
- Fractional font sizes that render differently across browsers.

## 2. Use good fonts

Thousands of typefaces exist. Developing a refined eye takes years, but a few
heuristics separate most good choices from bad ones quickly.

### Play it safe with a neutral sans

For UI design, a fairly neutral sans-serif is the safest bet. If you do not
trust your taste, use a system font stack:

```css
font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans",
  Ubuntu, Cantarell, "Helvetica Neue", sans-serif;
```

It may not be the most ambitious choice, but users are already used to it and it
renders reliably. A distinctive display face can still carry the brand in
headlines.

### Prefer families with at least five weights

As a general rule, typefaces with many weights are crafted with more care than
those with only one or two. On font directories, filter by number of styles.
Aim for 10+ styles to account for italics; on Google Fonts this cuts out roughly
85% of the options. This is a heuristic, not proof of quality.

### Optimize for legibility

Typefaces are designed for specific purposes:

- **Headline faces** often have tighter letter-spacing and shorter lowercase
  letters (shorter x-height). They look striking large but can be hard to read
  small.
- **Text faces** often have wider letter-spacing and taller x-heights. They are
  designed for small sizes.

Do not use a condensed display face with a short x-height for main UI text.
Conversely, do not use a wide text face at display sizes without adjusting
spacing; it can look loose.

### Trust the wisdom of the crowd

Popular fonts are usually popular for a reason. Sorting by popularity is a good
way to narrow the field, especially for a serif or display face where personal
taste is harder to calibrate.

### Steal from people who care

Inspect sites whose typography you admire. Design teams with strong opinions
often choose faces you would never find through safe filters. Note the pairing,
weights, sizes and spacing, then adapt the principle rather than copying the
brand.

### Developing intuition

Pay attention to typography on well-designed sites. You will soon become
comfortable labeling a typeface as strong or weak. Until then, the heuristics
above are enough.

### Agent procedure

- Choose one body family and, optionally, one display family.
- Confirm the weights and italics actually needed are available.
- Use the body family for UI controls, tables and small text.
- Use the display family only at large sizes.
- Define a fallback stack with similar metrics.
- Check rendering at 12-14px, not just in the specimen.

### Failure modes

- A display font used for 13px table cells.
- Three font families with no clear role separation.
- A font with only regular and bold, then needing medium and semibold.
- A trendy font that renders poorly on Windows or at small sizes.
- A condensed font used for long body copy.

## 3. Keep your line length in check

When styling paragraphs, it is easy to fit text to the layout instead of
creating the best reading experience. Usually this means lines that are too
long.

For comfortable reading, aim for **45-75 characters per line**. On the web, a
width of **20-35em** gets you in the right range, depending on the font. About
`60ch` is a practical starting max-width.

```css
.prose {
  max-width: 60ch;
}
```

### Wider content

If paragraphs sit beside images or large components, keep the paragraph width
limited even when the overall content area must be wider. Different widths in
the same content area can look counterintuitive at first, but the result is
usually more polished.

### Agent procedure

- Set a max-width on prose, not on the whole page.
- Use `ch` or `em` units for the reading measure.
- Check the actual character count at the rendered width, not just the CSS.
- Keep tables, code blocks and media allowed to exceed the prose width.
- Recheck at 400px and at wide desktop.

### Failure modes

- Body text spanning 1400px.
- A 45-character line on mobile because the container has too much padding.
- Centering every paragraph and calling it a layout.
- Constraining images to the prose width when they need more detail.

## 4. Baseline, not center

When mixing font sizes on one line, such as a large card title and a small set
of actions, the instinct is to vertically center them. With significantly
different sizes, the result often looks off; with close sizes, the awkward
alignment becomes obvious.

Align mixed sizes by their **baseline**: the imaginary line the letters rest on.
This uses an alignment reference the eye already perceives.

```css
.row {
  display: flex;
  align-items: baseline;
}
```

### When centering is fine

Centering is appropriate when items are visually independent, have no shared
reading line, or are icon-only. For text of different sizes that should read as
one row, baseline alignment is usually cleaner.

### Failure modes

- A 24px title and 13px actions vertically centered, creating a visible offset.
- Icons centered against text when the icon should align to the cap height or
  baseline.
- Baseline-aligning elements that should be centered as a group.

## 5. Line-height is proportional

A line-height of about 1.5 is a reasonable starting point, but the right value
depends on line length and font size.

### Accounting for line length

Line spacing exists to help the eye find the next line when text wraps. If lines
are too tight, readers skip or repeat lines. The problem gets worse as lines get
longer, because the eye travels farther horizontally.

Line-height and paragraph width are proportional:

- Narrow content can use a shorter line-height, around 1.5.
- Wide content may need a line-height as tall as 2.

### Accounting for font size

Small text needs more line spacing because finding the next line is harder.
Large headlines need less; a line-height of 1 can be fine for display text.

Line-height and font size are inversely proportional:

| Font size | Line-height |
| --- | --- |
| 12-14px | 1.5-1.7 |
| 16-18px | 1.5-1.6 |
| 20-24px | 1.4-1.5 |
| 30-36px | 1.2-1.3 |
| 48px+ | 1.0-1.1 |

These are starting ranges, not exact rules. Test with the actual typeface and
line length.

### Agent procedure

- Use unitless line-heights so they scale with font size.
- Set body line-height based on the measure: shorter for 45-60ch, taller for
  70-75ch.
- Reduce line-height for headings.
- Check multi-line headings, not just single-line samples.
- Avoid fixed pixel line-heights that break when the font size changes.

### Failure modes

- One global `line-height: 1.5` on 72px headlines, creating huge gaps.
- `line-height: 1.2` on 12px captions, making them cramped.
- Long paragraphs at 1.4, causing readers to lose their place.
- Fixed line-height in pixels that clips custom fonts.

## 6. Not every link needs a color

In prose, a link needs to stand out and look clickable. In an interface where
almost everything is a link, the same treatment is overbearing.

### Contextual link treatments

| Context | Treatment |
| --- | --- |
| Link inside paragraph text | Color plus underline, or a strong color contrast |
| Link-heavy navigation or list | Heavier weight or darker color; underline on hover/focus |
| Ancillary link (help, terms, metadata) | Underline or color on hover/focus only |
| Primary action | Button, not a text link |
| Destructive link | Color plus confirmation; not color alone |

Use color plus another cue (underline, weight, icon) so color is not the only
signal. Ensure a visible focus style.

### Agent procedure

- Identify whether the link is prose or interface chrome.
- In prose, make it unmistakable.
- In a link-heavy UI, reduce the default emphasis and increase it on hover/focus.
- Keep visited/hover/active/focus states distinguishable.
- Never remove the focus indicator.

### Failure modes

- Every table cell blue and underlined.
- A footer full of bright blue links competing with the main action.
- A link distinguished only by color.
- A link with no visible focus state.

## 7. Align with readability in mind

Text should generally align with the direction of the language. For English and
most left-to-right languages, that means most text should be left-aligned.

### Center alignment

Center alignment can look great for headlines, short independent blocks and
empty-state messages. If text is longer than two or three lines, it will almost
always look better left-aligned.

If one block in a centered group is too long, the easiest fix is often to
rewrite it shorter. That fixes the alignment and makes the design more
consistent.

### Right-align numbers

In tables, right-align numbers so decimals and digits line up. This makes values
much easier to compare at a glance. Use tabular figures when available:

```css
.numeric {
  font-variant-numeric: tabular-nums;
  text-align: right;
}
```

### Justified text

Justified text can look formal and print-like, but without hyphenation it
creates awkward gaps between words. If you justify, enable hyphenation. Even
then, left-aligned text is usually safer on the web.

### Agent procedure

- Default to left alignment for body text in LTR languages.
- Center only short blocks, with intent.
- Right-align numeric columns and use tabular figures.
- Hyphenate justified text or avoid justification.
- Check alignment with real content, including long words and URLs.

### Failure modes

- A three-paragraph centered description.
- Numbers left-aligned in a financial table.
- Justified text with rivers of whitespace.
- Mixing centered and left-aligned sections with no logic.

## 8. Use letter-spacing effectively

As a general rule, trust the typeface designer and leave letter-spacing alone.
There are two common exceptions.

### Tightening headlines

A family designed for small text often has wider letter-spacing. At headline
sizes, that can look loose. Decreasing letter-spacing can mimic a
purpose-built display face:

```css
h1 {
  letter-spacing: -0.02em; /* start subtle; adjust by eye */
}
```

Do not try the reverse: headline fonts rarely work well at small sizes even if
you increase letter-spacing.

### Improving all-caps legibility

Most fonts optimize spacing for sentence case. Lowercase letters have varied
shapes and heights (ascenders, x-height, descenders), which help distinguish
words. All-caps text has uniform height and fewer distinguishing features, so it
often needs more letter-spacing:

```css
.eyebrow {
  text-transform: uppercase;
  letter-spacing: 0.06em; /* start subtle; adjust by eye */
}
```

### Agent procedure

- Leave default spacing for body text.
- Tighten large headlines from wide text faces slightly.
- Add spacing to all-caps labels and buttons.
- Check at the actual size and weight; values that look right in a specimen may
  be wrong in context.
- Do not use letter-spacing to fix a bad font choice.

### Failure modes

- Negative letter-spacing on 12px body text.
- All-caps labels with default tracking, looking cramped.
- Tightening a headline so much that letters touch.
- Using a display face at small sizes and compensating with spacing.

## Typography Checklist

- [ ] Every text style maps to a constrained type scale.
- [ ] Sizes are in `px` or `rem`, not compounding `em` chains.
- [ ] One body family and at most one display family, with real roles.
- [ ] The body face is legible at 12-16px.
- [ ] Prose line length is roughly 45-75 characters.
- [ ] Line-height is chosen by font size and line length.
- [ ] Mixed sizes on one line align on the baseline.
- [ ] Links have context-appropriate emphasis and a visible focus state.
- [ ] Body text is left-aligned; numbers are right-aligned.
- [ ] Justified text is hyphenated or avoided.
- [ ] Letter-spacing is adjusted only for headlines and all-caps.
- [ ] Typography survives long content, narrow widths and dark mode.

## Related References

- [Color](color.md) for text contrast and colored surfaces.
- [Hierarchy](hierarchy.md) for emphasis beyond size.
- [Layout and spacing](layout-and-spacing.md) for line length and grouping.
