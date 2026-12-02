# Layout and Spacing

Covers the "Layout and Spacing" part of *Refactoring UI*: whitespace, spacing
systems, content widths, grids, independent sizing and grouping.

Read this when:

- The interface feels cramped, cluttered or too empty.
- Gaps and paddings look inconsistent.
- The layout stretches content across the whole screen.
- A grid is forcing a sidebar or card to the wrong width.
- A component gets smaller on a medium screen than on a large one.
- Labels and inputs do not look clearly grouped.
- Mobile spacing looks like a scaled-down desktop.

## 1. Start with too much white space

The easiest way to clean up a design is to give every element more room to
breathe. The reason we often do not is that we add space only until something
stops looking actively bad. That produces the minimum acceptable amount, not a
great result.

### Remove, do not add

When designing for the web, whitespace is usually added incrementally: something
looks cramped, so a little margin or padding is added. A better approach is to
start with too much space, then remove it until the result feels right.

What seems like "a little too much" when staring at one element often reads as
"just enough" in the context of a complete UI. The eye adapts to isolation.

### Agent procedure

1. Double the padding and margins around the element or section.
2. Step down through the spacing scale until the composition feels balanced.
3. Check the result at a realistic viewport, not zoomed into one component.
4. Check dense views separately; do not let a spacious default break a data
   table or dashboard.

### Dense UIs have their place

A dashboard where many values must be visible at once may benefit from a more
compact layout. The important point is that density is a deliberate decision,
not the default. It is more obvious when you need to remove space than when you
need to add it, so start spacious and compress only with a reason.

### Failure modes

- A card with 16px padding around 14px text, leaving no breathing room.
- A page where every section touches the next.
- A settings form with 8px between every field and 8px between groups, so
  nothing looks grouped.
- A dashboard forced into marketing-page spacing, so only three metrics fit.

## 2. Establish a spacing and sizing system

Do not choose between 120px and 125px by eye. A constrained set of values makes
decisions faster and designs more consistent.

### A linear scale is not enough

"Everything is a multiple of 4px" is not a useful system by itself. It still
leaves too many options. A useful scale must consider the relative difference
between adjacent values:

- At the small end, 12px to 16px is a 33% increase, which is very visible.
- At the large end, 500px to 520px is a 4% increase, which is barely perceptible.

For the scale to make decisions easy, adjacent values should differ by roughly
25% or more through the small and middle ranges. At the very top, values can be
slightly closer in percentage terms because they are already far apart in
absolute pixels.

### A practical scale

Start with a sensible base. 16px is a good choice: it divides well and is the
default browser font size.

| Value | Multiple of 16 | Typical use |
| --- | --- | --- |
| 4px | 0.25x | Icon/text gap, hairline spacing |
| 8px | 0.5x | Compact gap, chip padding |
| 12px | 0.75x | Input vertical padding, tight stack |
| 16px | 1x | Base gap, button horizontal padding |
| 24px | 1.5x | Card padding, form group gap |
| 32px | 2x | Large card padding, section inner gap |
| 48px | 3x | Component gap, small section spacing |
| 64px | 4x | Section spacing |
| 96px | 6x | Large section spacing |
| 128px | 8x | Page section rhythm |
| 192px | 12x | Hero/page rhythm |
| 256px | 16x | Large layout dimension |
| 384px | 24x | Panel/sidebar dimension |
| 512px | 32x | Wide content dimension |
| 640px | 40x | Page container |
| 768px | 48x | Wide page container |

This scale is a starting point, not a law. Adapt the upper end to the product's
canvas, but keep the relative-jump principle.

### Using the system

- Need space under an element? Pick a value from the scale.
- Not quite enough? Try the next value. Do not invent 18px.
- Need a width? Prefer a scale value or a content-derived max-width.
- Need a new value? Ask whether the scale is missing a real role. If so, add a
  token deliberately; do not add a one-off.
- Use the same scale for margin, padding, width, height, gap and icon size where
  practical.

### Failure modes

- A scale with 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16... px.
- A scale that is linear all the way up, offering 500, 504, 508, 512.
- Using one scale for spacing and an unrelated ad-hoc set for widths.
- Adding a token for every local exception until the system is meaningless.

## 3. You do not have to fill the whole screen

Just because the canvas is 1440px wide does not mean the content should be. If a
layout needs 600px, use 600px. Spreading content out or making it unnecessarily
wide makes the interface harder to interpret; extra space around the edges does
not hurt.

### Sections do not need to match

A full-width navigation bar does not require every section below it to be
full-width. Give each element the space it needs. Do not make something worse
just to make it match something else.

### Shrink the canvas

If designing a small interface on a large canvas is difficult, shrink the
canvas. A responsive web app can start at roughly 400px, designing the mobile
layout first. The constraints become real, and the decisions become easier.

Once the mobile design works, expand to a larger screen and adjust anything that
felt like a compromise. You will often need fewer changes than expected.

### Think in columns

If content works best at a narrow width but feels unbalanced in a wide UI, split
it into columns instead of making it wider:

- A narrow form plus a supporting-text column.
- A reading column plus a table of contents.
- A settings form plus a help/preview panel.
- A main content column plus a metadata sidebar.

The form stays at its optimal width while the page uses the available space.

### Do not force it

Do not cram everything into a small area either. If a section needs space, use
it. The principle is not "always narrow"; it is "give each element the space it
needs."

### Agent procedure

- Set a readable max-width for prose and forms.
- Let the page background extend, not the content.
- At wide viewports, add columns or whitespace rather than stretching controls.
- At narrow viewports, stack and reduce, not merely scale.
- Check 400px, 768px, 1280px and a wide desktop.

### Failure modes

- A login form stretched to 1000px.
- A settings page with 200-character-wide helper text.
- A marketing section full-width because the nav is full-width.
- A mobile layout that is just the desktop layout at 50% zoom.
- A narrow form floating in a huge empty page with no compositional balance.

## 4. Grids are overrated

A 12-column grid is a useful way to simplify some layout decisions and create
order. But outsourcing every layout decision to a grid can do more harm than
good.

### Grids are fluid by default

A grid system gives elements percentage-based widths chosen from a constrained
set. In a 12-column grid, each column is 8.33% wide (before gutters). An element
is "on the grid" if its width is a multiple of that.

The problem: some elements should have a fixed width, not a relative one.

### Sidebar example

A traditional sidebar layout might assign the sidebar 3 columns (25%) and the
main content 9 columns (75%). At first this looks fine. But:

- On a wider screen, the sidebar grows, taking space the main content could use.
- On a narrower screen, the sidebar shrinks below its minimum readable width,
  causing awkward wrapping or truncation.

A better layout:

- Sidebar: fixed width optimized for its contents.
- Main content: flexes to fill the remaining space.
- Inside the main content, a local grid can lay out its children.

### Within components

Do not use percentages to size something unless you actually want it to scale.
A button, avatar, icon, input or card often has an optimal size. A percentage
makes it grow and shrink for no user benefit.

### Do not shrink an element until you need to

Imagine a login card sized as 6 columns (50%) with a 3-column offset on each
side. On medium screens it looks narrow, so it is changed to 8 columns (66%).
Because column widths are fluid, there is now a range of screen sizes where the
card is wider on medium screens than on large screens.

If 500px is the optimal width for the card, why should it ever be smaller than
500px while there is space? Instead:

- Give the card a `max-width: 500px`.
- Center it.
- Only force it to shrink when the viewport is narrower than the max-width.

### Fixed vs fluid decision table

| Element | Width strategy | Reason |
| --- | --- | --- |
| Reading column | Fixed max-width | Optimal line length |
| Form | Fixed max-width | Optimal control width |
| Sidebar | Fixed width, collapsible | Contents have a stable width |
| Main content | Fluid | Uses remaining space |
| Data table | Fluid with min-width | Needs columns, may scroll |
| Button | Content width or fixed size | Does not need to stretch |
| Card grid | Fluid columns with min/max | Responsive repetition |
| Icon/avatar | Fixed | Intended size and legibility |
| Modal | Max-width with viewport cap | Readability and fit |
| Hero image | Fluid with aspect ratio | Fills composition |

### Agent procedure

1. Ask whether the element should scale with the viewport.
2. If not, give it a fixed width or max-width.
3. If yes, define the minimum and maximum acceptable sizes.
4. Only use grid columns when the relationship between columns is genuinely
   proportional.
5. Test the "medium screen narrower than large screen" case.

### Failure modes

- A sidebar that becomes 400px wide on an ultrawide monitor.
- A login card that is 300px on mobile, 600px on tablet and 500px on desktop
  because of column math.
- A button stretched to the full width of a card for no reason.
- A 12-column grid applied inside a 200px component.

## 5. Relative sizing does not scale

It is tempting to believe every part of an interface should scale relative to
every other part. It is not true. Relationships that work at one size often do
not work at another.

### The headline example

Suppose desktop body copy is 18px and the headline is 45px. The headline is 2.5x
the body. If that relationship is encoded as `2.5em`, then at a mobile size where
body copy becomes 14px:

- Headline = 2.5 x 14 = 35px.
- 35px is far too large for a small screen.

A better mobile headline might be 20-24px, only 1.5-1.7x the 14px body. The
relationship has changed because the context changed. There was no stable
relationship to encode.

### General rule

Elements that are large on large screens need to shrink faster than elements
that are already fairly small. The difference between small and large elements
should be less extreme at small screen sizes.

### Relationships within a component

The same applies inside a single component. A button might have:

- 16px font.
- 16px horizontal padding.
- 12px vertical padding.

It is tempting to define padding in `em` so that changing the font size scales
the whole button proportionally. The result preserves proportions, but it looks
like a zoomed button, not a genuinely larger one.

Better: let padding become more generous at larger sizes and tighter at smaller
sizes. A large button should feel like a larger button, not a scaled-up medium
button.

### Agent procedure

- Size text roles independently at each breakpoint.
- Do not tie padding to font-size unless you truly want proportional zoom.
- Define control sizes explicitly: small, medium, large, with their own heights,
  padding and font sizes.
- Recheck the visual relationship after each breakpoint change.
- Use `rem` for accessibility where appropriate, but not `em` chains that
  compound unpredictably.

### Failure modes

- `font-size: 2.5em` on every headline, producing enormous mobile headings.
- `padding: 1em` on buttons, producing tiny hit areas at small text sizes.
- A card where the icon, heading and body all shrink by the same percentage.
- Using `transform: scale()` to create a smaller or larger component.

## 6. Avoid ambiguous spacing

When groups are explicitly separated by a border or background color, it is
obvious which elements belong together. Without a visible separator, spacing
must do the work.

If the space below a label equals the space below its input, the label and input
do not feel connected. At best, the user has to work harder to interpret the
form; at worst, they put data in the wrong field.

### The proximity rule

Whenever spacing connects a group of elements, make sure there is more space
around the group than within it. The ratio should be visually obvious, not a
1px difference.

### Common cases

| Case | Within-group spacing | Between-group spacing |
| --- | --- | --- |
| Label + input | 4-8px | 24-32px to next field |
| Input + helper text | 4-8px | 24-32px to next field |
| Icon + label | 4-8px | 16-24px to next item |
| Heading + paragraph | 8-12px | 32-48px to next section |
| List item lines | line-height | 8-16px between items |
| Bullet + text | 8-12px | 12-16px between bullets |
| Card title + body | 8-12px | 24-32px to next card |
| Button group | 8-12px | 24-32px to surrounding content |

### Headings and lists

The same problem appears in article design:

- Too little space above a section heading makes it look attached to the
  previous section.
- Space between bullets equal to the line-height makes the list look like one
  continuous paragraph.

### Horizontal spacing

It is not only vertical. In a horizontal group of icon + label + action, equal
gaps make it unclear which items belong together. Use proximity to show the
grouping.

### Agent procedure

1. Draw boxes around logical groups.
2. Set the internal gap to one value from the scale.
3. Set the external gap to at least the next step, preferably two steps.
4. Check with a squint test: groups should be visible as blocks.
5. If a border is doing the grouping, ask whether spacing alone could do it.

### Failure modes

- Equal margins around labels and inputs.
- A section heading with the same top and bottom margin as body paragraphs.
- A list where bullet spacing equals line spacing.
- A toolbar where every control has the same gap, regardless of grouping.
- Using a border to compensate for poor proximity.

## Layout and Spacing Checklist

- [ ] The layout starts spacious and removes space deliberately.
- [ ] Every margin, padding, gap and dimension comes from a scale.
- [ ] Adjacent scale values differ by roughly 25% or more.
- [ ] Content widths are based on readability and component needs, not canvas
      width.
- [ ] Fixed vs fluid sizing is a deliberate choice per element.
- [ ] No element shrinks below its optimal size while space is available.
- [ ] Type and padding scale independently across breakpoints.
- [ ] Groups have more space around them than within them.
- [ ] A squint test reveals clear grouping without relying on borders.
- [ ] The layout works at 400px, 768px, 1280px and wide desktop.

## Related References

- [Typography](typography.md) for line length and vertical rhythm.
- [Hierarchy](hierarchy.md) for deciding which groups matter.
- [Audit playbook](audit-playbook.md) for the spacing review pass.
