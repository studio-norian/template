# Finishing Touches

Covers the "Finishing Touches" part of *Refactoring UI*: supercharging defaults,
accent borders, background decoration, empty states, fewer borders and thinking
outside the box.

Read this when:

- The design is competent but bland.
- Empty states are missing or boring.
- Every section uses a border to separate things.
- Components look like default library output.
- A page needs personality without a redesign.

## 1. Supercharge the defaults

You do not always need new sections or components. Often you can liven up a page
by improving what is already there.

### Lists

Replace default bullets with icons:

- Checkmarks for benefits.
- Arrows for steps.
- Locks for security features.
- Custom symbols for domain concepts.

Keep icons at the intended size and balance their contrast against the text. A
list of heavy solid icons can overwhelm the content.

### Testimonials

Promote quotes into visual elements:

- Increase the quote mark's size.
- Change its color to an accent.
- Give the quote more space.
- Use a larger, lighter weight for the quote text.
- Keep attribution visually secondary.

Do not let decoration obscure the actual testimonial. The words are the proof.

### Links

Give links a deliberate treatment:

- A simple color and weight change.
- A thicker custom underline.
- An underline that partially overlaps the text.
- An arrow for external links.

Keep the treatment consistent and accessible. A custom underline must not
disappear on hover or focus.

### Form controls

Custom checkboxes and radio buttons are an easy way to add color:

- Use a brand color for the selected state.
- Keep the unchecked state neutral and clear.
- Preserve a visible focus ring.
- Do not rely on color alone; use a checkmark or dot.

### Pull quotes and stats

- Increase the size of a key number.
- Use a lighter weight for the unit.
- Add a short accent rule.
- Keep the label secondary.

### Failure modes

- Replacing every bullet with a different icon.
- A giant quote mark that overpowers the quote.
- A custom checkbox that removes the focus ring.
- Decoration added before hierarchy and spacing are resolved.

## 2. Add color with accent borders

If you are not a graphic designer, accent borders are a simple way to add visual
flair without illustration or photography.

### Where to use them

- Across the top of a card.
- On the active navigation item.
- Along the side of an alert.
- As a short rule under a headline.
- Across the top of an entire layout.
- On the left edge of a selected list item.

### Rules

- Use one accent color per view, or a small semantic set.
- Keep the border thin, usually 2-4px.
- Make it part of the component's shape, not a random stripe.
- Do not use an accent border on every card; then it becomes noise.
- Ensure the accent does not carry meaning alone; pair it with text or an icon.

### Example

```css
.card--accent {
  border-top: 3px solid var(--primary-500);
}

.nav__item--active {
  box-shadow: inset 3px 0 0 var(--primary-500);
}
```

### Failure modes

- Every card has a different accent color.
- A 1px accent that is invisible.
- An accent border used to indicate status without a label.
- Accent colors that clash with the semantic palette.

## 3. Decorate your backgrounds

Even with good hierarchy, spacing and typography, a design can feel plain.
Background decoration can break monotony without changing the structure.

### Change the background color

A different background color can:

- Emphasize an individual panel.
- Separate entire page sections.
- Create a sense of rhythm.
- Support the brand temperature.

Use a subtle tint from the neutral or primary family. Do not make every section
a different color.

### Use a subtle gradient

For a more energetic look, use a slight gradient. Keep the two hues within about
30° of each other for a natural result. A gradient between unrelated hues can
look muddy.

```css
.hero {
  background: linear-gradient(
    135deg,
    hsl(220 80% 60%),
    hsl(250 70% 55%)
  );
}
```

### Use a repeating pattern

A subtle repeatable pattern can add texture. Keep the contrast between the
pattern and the background low so readability is not affected.

Patterns can repeat across the whole background or along a single edge. An
edge-only pattern often feels more intentional and less busy.

### Add a simple shape or illustration

Instead of decorating an entire background, place one or two simple graphics:

- Geometric shapes.
- A small chunk of a repeatable pattern.
- A simplified map or diagram.
- A brand illustration.

Keep contrast low and keep the decoration away from critical content.

### Rules for background decoration

- Decoration must never reduce text contrast.
- Use one technique per section, not all of them.
- Keep the background quieter than the foreground.
- Repeat the decoration consistently across similar sections.
- Test at mobile widths, where crops may cut the decoration awkwardly.

### Failure modes

- A busy pattern behind body text.
- A gradient between clashing hues.
- A different background color for every section.
- An illustration that overlaps the primary action.
- Decoration used to compensate for weak hierarchy.

## 4. Do not overlook empty states

If a feature depends on user-generated content, the empty state is a priority,
not an afterthought. It is the user's first interaction with the feature.

A blank screen with a small "No items" message is a missed opportunity. It gives
no reason to act and makes the product feel unfinished.

### What a good empty state does

1. Explains what the feature is for.
2. Shows the value of adding the first item.
3. Gives one clear primary action.
4. Removes irrelevant chrome.
5. Uses an image or illustration intentionally.
6. Matches the product's personality.

### Hide irrelevant UI

If the feature has tabs, filters, search or bulk actions that do nothing until
content exists, hide them. There is no point presenting actions that cannot
work.

### Example structure

- A short headline: "No projects yet."
- One sentence of value: "Create a project to organize your work and invite your
  team."
- A primary button: "Create project."
- A simple illustration or icon.
- A secondary link to documentation, only if useful.

### Copy

Use the product's voice. A friendly consumer app can be warm; a serious
enterprise tool should be clear and direct. Avoid jokes that obscure what to do.

### Failure modes

- A blank page with no explanation.
- "No data" as the only copy.
- A disabled primary action with no explanation.
- Tabs and filters visible over an empty table.
- A generic illustration that has nothing to do with the feature.
- A giant empty state that pushes the action below the fold.

## 5. Use fewer borders

When you need separation between two elements, do not immediately reach for a
border. Too many borders make a design feel busy and cluttered.

### Alternatives

| Technique | Best for | Notes |
| --- | --- | --- |
| Box shadow | Outlining a surface subtly | Works when the element differs from the background |
| Two background colors | Adjacent regions | Often enough without a border |
| Extra spacing | Groups and sections | Adds separation without new UI |
| A single divider | Dense lists or tables | Use sparingly, low contrast |
| Weight/contrast | Text hierarchy | Separation without lines |

### Use a box shadow

A box shadow can outline an element like a border but be more subtle. It works
best when the element's background differs from the page.

```css
.panel {
  background: var(--surface);
  box-shadow: 0 0 0 1px hsl(220 20% 10% / 0.06);
}
```

### Use two background colors

Giving adjacent elements slightly different background colors is often all the
distinction needed. If you already use different background colors plus a
border, try removing the border.

### Add extra spacing

Increasing the space between groups can create separation without introducing
any new UI. This is often cleaner than a divider.

### When borders are appropriate

- Dense tables where rows need clear separation.
- Inputs where the boundary defines the hit area.
- Focus states.
- A deliberate editorial or brutalist style.
- Cases where background and spacing cannot create enough separation.

### Failure modes

- A card with a border, a shadow and a different background.
- Borders around every section, creating a grid of boxes.
- A divider between every list item, including the last.
- Low-contrast borders that look like rendering artifacts.

## 6. Think outside the box

Most people have preconceived notions about how components should look. Just
because a pattern is common does not mean it is the only option.

### Dropdowns

A dropdown does not have to be a plain list of links. It is a floating box; you
can:

- Break it into sections.
- Use multiple columns.
- Add supporting text.
- Add colorful icons.
- Include a search field.
- Show previews or metadata.

Keep it usable: keyboard navigation, focus management and clear grouping still
matter.

### Tables

Tables do not have to be columns of plain text:

- Combine related columns when sortability is not needed.
- Introduce hierarchy inside a cell.
- Add images or avatars.
- Use color to enrich existing data.
- Use expandable rows for detail.

Do not sacrifice scannability or accessibility for novelty.

### Radio buttons

A stack of labels with tiny circles is not the only option. If the choice is an
important part of the UI, use selectable cards:

- Show the option name and a short description.
- Use a selected border/background and a checkmark.
- Keep the native input for accessibility, visually hidden if necessary.
- Support keyboard navigation.

### Other opportunities

- Segmented controls instead of plain tabs for view switching.
- Steppers instead of a long form.
- Command palettes instead of deep menus.
- Inline editing instead of a separate edit page.
- Rich empty states instead of blank tables.
- A date picker with a distinct visual treatment.

### The balance

Constraints are powerful. A design system prevents chaos. But sometimes a bit
of freedom is what takes an interface to the next level. Break a convention when
you have a reason and can preserve clarity, accessibility and consistency.

### Failure modes

- Novelty for its own sake, making a familiar control unrecognizable.
- A custom dropdown that breaks keyboard navigation.
- A table redesigned into cards that are harder to scan.
- Selectable cards that do not expose a radio group to assistive technology.
- Inconsistent custom controls across the app.

## Finishing Checklist

- [ ] Default lists, quotes, links and form controls have been intentionally
      styled.
- [ ] Accent borders are used sparingly and consistently.
- [ ] Background decoration is subtle and does not hurt readability.
- [ ] Empty states explain value, show a primary action and hide irrelevant
      chrome.
- [ ] Borders are removed where background, shadow or spacing can do the job.
- [ ] At least one component has been reconsidered beyond its default pattern.
- [ ] Custom treatments preserve keyboard, focus and screen-reader behavior.
- [ ] The finish supports the hierarchy rather than competing with it.

## Related References

- [Hierarchy](hierarchy.md) for emphasis and action priority.
- [Color](color.md) for accents, tints and contrast.
- [Depth](depth.md) for shadows and layered compositions.
- [Component recipes](component-recipes.md) for applying these details to
  common surfaces.
