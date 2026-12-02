# Hierarchy

Covers the "Hierarchy is Everything" part of *Refactoring UI*: how to make
importance visible, how to de-emphasize instead of shouting, how to handle
labels, and how to rank actions.

Read this when:

- Everything on the screen competes for attention.
- The primary action is not obvious.
- Text, icons or buttons all have the same visual weight.
- Labels dominate the data they describe.
- A destructive action is styled as if it were the main task.
- Headings are large because they are `h1`, not because they need to be.

## 1. Not all elements are equal

Visual hierarchy is how important elements appear relative to one another. It is
the most effective tool for making an interface feel designed, and it has little
to do with superficial styling.

When everything competes, the result is noise: one wall of content with no clear
entry point. When secondary and tertiary information is deliberately
de-emphasized and the important elements are highlighted, the same colors, fonts
and layout immediately feel better.

### Hierarchy inventory

For every screen, list the elements and assign a rank:

| Rank | Question | Typical treatment |
| --- | --- | --- |
| Primary | What must the user see or do first? | Darkest, largest or boldest; solid action |
| Secondary | What supports the primary task? | Mid contrast, normal weight, same or smaller size |
| Tertiary | What is available but not needed now? | Light contrast, smaller, quieter |
| Decorative | What adds meaning or atmosphere without information? | Low contrast, no competition |

Then check the rendering: squint or blur the screen. The visual winner should
match the ranked winner. If not, change the treatment, not the rank.

### The de-emphasis principle

The fastest way to make the primary element stand out is often not to add
emphasis to it, but to remove emphasis from its competitors. Before making the
primary button bigger, brighter or bolder, ask:

- Does the sidebar need a background color?
- Do inactive navigation items need full-strength text?
- Does every card need a border and a shadow?
- Do labels need to be as dark as values?
- Does the icon need to be as strong as the text?

### Failure modes

- Five equally prominent cards on a dashboard.
- A page title, section title and card title all at 24px bold.
- Every button solid and saturated.
- Icons that are darker or larger than the labels they support.
- Decorative illustrations competing with the main action.

## 2. Size is not everything

Relying on font size alone leads to primary content that is too large and
secondary content that is too small. Large jumps are clumsy, and small text is
hard to read. Weight and color can carry hierarchy with less collateral damage.

### Use three text colors

A practical system:

| Level | Color | Use |
| --- | --- | --- |
| Primary | Very dark neutral | Headlines, key values, primary body |
| Secondary | Mid grey | Dates, descriptions, supporting copy |
| Tertiary | Light grey | Footnotes, captions, disabled-adjacent metadata |

Use a dark color for primary content, a grey for secondary content and a lighter
grey for tertiary content. This gives you three levels without changing font
size at all.

### Use two weights

Two weights are usually enough for UI work:

- A normal weight (400, or 500 depending on the typeface) for most text.
- A heavier weight (600 or 700) for emphasis.

Avoid weights below 400 for small UI text. Light weights can work for very large
headlines, but at small sizes they become hard to read. If you want to
de-emphasize text, use a lighter color or a smaller size instead of a thinner
weight.

### Combine the levers

| Goal | Preferred levers | Avoid |
| --- | --- | --- |
| Make a headline primary | Weight + dark color + moderate size | Huge size alone |
| Make metadata secondary | Mid grey + normal weight + one size down | Tiny 10px text |
| Make a caption tertiary | Light grey + small size | Light font weight at small size |
| Make a number scannable | Weight + tabular figures + right alignment | Color alone |
| Make a label quiet | Smaller + lower contrast | Low-contrast grey on a colored surface |

### Failure modes

- A 48px page title and 11px body text to create hierarchy.
- Using font weight 300 for secondary text at 13px.
- Making every secondary item a different grey with no system.
- Using color alone to distinguish primary from secondary text.

## 3. Do not use grey text on colored backgrounds

Grey text works on white because the effect is reduced contrast. On a colored
background, simply choosing a grey does not produce the same effect: the grey
may clash with the hue, look dirty, or become unreadable.

### The transparent-white trap

Using white text with reduced opacity seems convenient, but it often results in
text that looks dull, washed out or disabled. On an image or pattern, the
background also shows through the text, further reducing legibility.

### Hand-pick the secondary color

Start from the background color and choose a new color with the same hue. Adjust
saturation and lightness until the text has lower contrast but still looks
intentional and clean.

Conceptual example:

```css
/* Background: hsl(220 80% 55%) */
/* Primary text: white or near-white */
/* Secondary text: same hue, lighter and less saturated than the bg,
   but not a neutral grey */
color: hsl(220 70% 88%);
```

The exact values depend on the background. The principle is:

- Keep the hue.
- Reduce contrast by moving toward the background, not toward neutral grey.
- Do not reduce opacity on white text over images or patterns.
- Check the resulting contrast ratio; "hand-picked" does not mean "accessible".

### On tints and dark surfaces

For a light tinted surface, use a darker shade of the same hue for secondary
text. For a dark surface, use a lighter shade of the same hue. In both cases,
the secondary text should feel like part of the surface family, not a grey
sticker placed on top.

### Failure modes

- `color: rgba(255,255,255,.6)` on a saturated brand color.
- Grey secondary text on a blue hero, producing a muddy purple.
- White text at 40% opacity over a photo.
- A dark panel with grey text that looks disabled.

## 4. Emphasize by de-emphasizing

Sometimes the main element is not standing out, and there is nothing left to add
to it. The active navigation item already has a different color, but it still
does not pop. The primary card already has a shadow, but it still competes.

In these cases, reduce the competition:

- Give inactive navigation items a softer color so they sit back.
- Remove the sidebar background color and let content sit on the page.
- Remove borders from secondary cards.
- Reduce the contrast of supporting icons.
- Move secondary actions into an overflow menu.
- Remove decorative elements near the primary action.

### Sidebar example

A sidebar with its own background can compete with the main content. Removing
the background and letting the content sit directly on the page often makes the
content feel more important without changing the content itself.

### Agent procedure

1. Identify the element that should win.
2. List every element within the same visual region that has similar contrast,
   weight, size or saturation.
3. Reduce one or more of those competitors by a full step in the system.
4. Re-check the squint test. If the target still loses, repeat.
5. Only then consider adding emphasis to the target.

### Failure modes

- Adding a gradient, glow or animation to the primary button instead of quieting
  the other buttons.
- Giving every nav item a colored icon, then wondering why the active item is
  hard to find.
- Keeping a strong page background behind a modal, so the modal has to shout.

## 5. Labels are a last resort

When presenting data, the naive `label: value` format gives every piece of data
equal emphasis. It also makes the interface look like a database dump. Often you
can remove the label entirely.

This is not about form accessibility. Form controls still need proper labels.
This is about presenting data.

### When the format is enough

Many values identify themselves:

- `janedoe@example.com` is an email address.
- `(555) 765-4321` is a phone number.
- `$19.99` is a price.
- `2026-12-02` is a date.
- `12.4 km` is a distance.

If the format is unambiguous, drop the label and give the value a strong
treatment.

### When context is enough

Context can identify data without a label:

- A job title under a person's name in a directory.
- A department under a name.
- A timestamp under a comment.
- A price under a product image.

Use position and grouping to carry the meaning. Do not add a label just because
the data came from a database column.

### Combine label and value

When a value is not self-explanatory, fold the label into the value:

| Naive | Combined |
| --- | --- |
| In stock: 12 | 12 left in stock |
| Bedrooms: 3 | 3 bedrooms |
| Members: 24 | 24 members |
| Duration: 45 min | 45 min |
| Status: Active | Active |

The combined form reads naturally, gives you one unit to style and makes the
important part (the number or state) easy to emphasize.

### When you need a label

Some interfaces genuinely need labels, especially when multiple similar values
must be scanned and compared:

- Dashboards with many metrics.
- Technical specifications.
- Financial statements.
- Comparison tables.
- Form summaries.

In these cases, keep the label but treat it as supporting content:

- Smaller than the value.
- Lower contrast.
- Normal or lighter weight.
- Positioned above, beside or below the value consistently.

Do not let the label become the loudest element by accident.

### When to emphasize the label

Sometimes the user is scanning for the label, not the value. On a product
specification page, someone looking for dimensions scans for "Depth", not
"7.6mm". In that case, make the label darker and the value slightly lighter, but
do not de-emphasize the value so much that it becomes hard to read.

### Decision table

| Situation | Treatment |
| --- | --- |
| Value format is self-evident | No label; emphasize value |
| Context makes it obvious | No label; rely on grouping |
| Value needs a unit or clarification | Combine label into value |
| Many similar values must be compared | Keep label, de-emphasize it |
| User scans for the label (specs) | Emphasize label, keep value readable |
| Dense table with headers | Column header is the label; do not repeat it per cell |

### Failure modes

- A profile card with "Name:", "Email:", "Phone:", "Department:".
- Dashboard cards where the label is 16px bold and the number is 14px grey.
- Repeating a column header inside every table cell.
- Removing labels from form inputs (this harms accessibility and is not the
  technique).

## 6. Separate visual hierarchy from document hierarchy

Use semantic markup: headings, lists, tables, labels and landmarks. But do not
let the browser's default heading sizes decide the visual hierarchy.

A page title marked `h1` may need to be small if it acts more like a label than a
headline. Section titles often support the content; the content should be the
focus, not the title. In extreme cases, include a heading for accessibility but
hide it visually when the content speaks for itself.

### Principles

- Choose elements for semantics and structure.
- Choose visual treatment for hierarchy.
- Do not make a title large just because it is an `h1`.
- Do not skip heading levels for visual reasons; use CSS to change appearance.
- Keep one `h1` per page where appropriate, even if it is visually small.
- Use `aria-labelledby` or visually hidden headings when the visible title is
  absent but the region needs a name.

### Example

A settings page may have:

- `h1`: "Settings" (visually 24px, not 48px).
- `h2`: "Profile" (visually 16px, semibold).
- Field labels: 13px, medium contrast.
- Values and controls: 16px, primary contrast.

The heading order is semantic; the visual hierarchy is designed.

### Failure modes

- A giant "Manage Account" title pushing the actual account data below the fold.
- Section titles larger than the content they introduce.
- Using `div` instead of `button` because the default button style is inconvenient.
- Skipping heading levels to get a smaller default size.

## 7. Balance weight and contrast

Bold text feels emphasized because it covers more surface area. In the same
space, more pixels are text and fewer are background. This surface-area model
explains why icons, solid shapes and thick borders can feel heavy even when
their color is not dark.

### Icons are heavy

Icons, especially solid ones, cover a lot of surface area. Next to text, they
tend to feel emphasized. Unlike text, you cannot change an icon's weight, so
balance it another way:

- Lower the icon's contrast with a softer color.
- Reduce its size.
- Use an outline style instead of a solid style.
- Give it more space so it does not crowd the text.
- Remove the icon if it does not add meaning.

### Borders are light

A thin 1px border in a soft color can be too subtle. Darkening the color may
make the design harsh and noisy. Increasing the width can add emphasis while
keeping the soft look.

| Problem | Fix |
| --- | --- |
| Border disappears | Increase width before darkening too much |
| Border feels harsh | Lighten the color or reduce width |
| Icon overwhelms label | Soften the icon color or use outline |
| Button text feels weak | Increase weight or contrast, not just size |
| Badge feels loud | Lower saturation/contrast, reduce size |

The general rule: contrast can compensate for weight, and weight can compensate
for contrast. Use them as a balance, not as independent knobs.

### Failure modes

- A solid black 24px icon next to 14px grey text.
- A 1px near-black border around every card.
- A bold label and a bold value with no contrast difference.
- Using a heavier font to fix low contrast instead of fixing the color.

## 8. Semantics are secondary: rank actions

When multiple actions are available, it is easy to style them by semantics
alone: every "save" is primary, every "delete" is red, every "cancel" is
outlined. But every action sits somewhere in a pyramid of importance.

### The action pyramid

| Level | Treatment | Typical count |
| --- | --- | --- |
| Primary | Solid, high-contrast background | One per view |
| Secondary | Outline or lower-contrast background | A few |
| Tertiary | Link-style, quiet, or in an overflow menu | A few |
| Destructive | Context-dependent | Usually secondary until confirmation |

Most pages have one true primary action, a couple of secondary actions and a few
seldom-used tertiary actions. Design the hierarchy first, then apply semantics.

### Examples

- A settings page: "Save changes" is primary; "Cancel" is secondary; "Reset to
  defaults" is tertiary or in a menu.
- A list page: "New item" is primary; search and filters are secondary controls;
  row actions are tertiary until hover/focus.
- A destructive confirmation dialog: "Delete" becomes primary in the dialog,
  but the trigger on the underlying page is secondary or tertiary.
- A checkout: "Place order" is primary; "Continue shopping" is secondary; promo
  code entry is tertiary.

### Destructive actions

Being destructive or high severity does not automatically mean a button should
be big, red and bold. If the destructive action is not the primary action on the
page, give it a secondary or tertiary treatment. Combine it with a confirmation
step where the destructive action actually is the primary action, and apply the
strong red treatment there.

### Agent procedure

1. List every action on the screen.
2. Rank by user goal, frequency and risk.
3. Choose one primary. If there are two, split the screen or demote one.
4. Style secondary actions with outline or lower-contrast fill.
5. Style tertiary actions as links or put them in an overflow menu.
6. For destructive actions, separate trigger styling from confirmation styling.
7. Check the squint test: only one action should read as solid and urgent.

### Failure modes

- Two solid primary buttons side by side.
- A red "Delete" button as the most prominent action on a settings page.
- Every row action visible and equally weighted.
- "Cancel" styled as a solid button that competes with "Save".
- A destructive action hidden so well that users cannot find it when they need
  it.

## Hierarchy Checklist

- [ ] The screen has one clear visual entry point.
- [ ] The primary action is obvious without reading every label.
- [ ] Secondary and tertiary elements are de-emphasized by at least one lever.
- [ ] Primary text, secondary text and tertiary text use a consistent system.
- [ ] No more than two or three font weights are in active use.
- [ ] Icons are balanced against adjacent text by contrast and size.
- [ ] Labels are absent, combined or de-emphasized unless the user scans for
      them.
- [ ] Heading tags are semantic, not the source of visual size.
- [ ] Only one action reads as primary.
- [ ] Destructive triggers are not automatically styled as primary.
- [ ] The hierarchy survives grayscale and the squint test.

## Related References

- [Typography](typography.md) for type scale, line-height and links.
- [Color](color.md) for contrast, tinted surfaces and accessible color.
- [Audit playbook](audit-playbook.md) for a full hierarchy review.
