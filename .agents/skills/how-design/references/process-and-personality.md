# Process and Personality

Covers the "Starting from Scratch" part of *Refactoring UI*: how to begin a design,
how much to design before building, how to choose a visual direction and how to
replace unlimited choice with a system.

Read this when:

- The page is blank and you do not know where to start.
- The scope keeps expanding or implementation never begins.
- The visual direction feels generic, inconsistent or undecided.
- You are choosing fonts, colors, radii or language tone.
- You keep agonizing over one-pixel or one-shade differences.

## 1. Start with a feature, not a layout

An "app" is a collection of features, not a shell. Before designing a few real
features, you do not have the information needed to decide on navigation,
sidebars, containers or logo placement. Starting with the shell produces
frustration because every shell decision is abstract.

### Do this

1. Pick one real user job, for example "search for a flight."
2. List the data and controls that job requires:
   - Departure city.
   - Destination city.
   - Departure date.
   - Return date.
   - Search button.
3. List the states: empty, valid, validation error, loading, no results, results,
   partial results, error.
4. Design that feature at the width it will actually use.
5. Only then ask what navigation or shell the feature implies.

The result may be smaller than the imagined app. That is a feature, not a
failure: a focused search screen can ship before a navigation system exists.

### Agent procedure

- Write a one-sentence job statement: "A [user] needs to [job] so that [outcome]."
- Inventory required fields, actions and data.
- Inventory states before layout.
- Defer shell decisions until at least two features exist or the navigation is
  clearly required by the job.

### Failure modes

- Designing a dashboard shell for a product with no data model.
- Choosing or rejecting a navigation pattern solely because other apps use it.
- Spending the first day on a logo and nav instead of the core interaction.
- Designing a feature around sample data that hides empty and error states.

## 2. Detail comes later

In the earliest stage, do not get stuck on typefaces, shadows, icons, border
radii or exact colors. Those decisions matter eventually, but they are premature
while the layout and flow are unresolved.

### Design in low fidelity

- Use paper and a thick marker. A Sharpie makes pixel-level obsession impossible,
  which is the point.
- Alternatively, use a deliberately plain wireframe with one font, one weight,
  boxes and no color.
- Explore several layouts quickly; keep them rough.
- Choose the layout that best supports the job, then move to higher fidelity.

### Hold the color

Even when refining in a design tool or browser, resist color at first. Designing
in grayscale forces spacing, contrast and size to carry the hierarchy. If the
screen works in grayscale, color becomes an enhancement rather than a crutch.

### Do not over-invest

Sketches and wireframes are disposable. Users cannot use a static mockup. Use
them to explore and decide, then leave them behind. The goal of low fidelity is
speed, not artifact production.

### Agent procedure

- Produce three to five grayscale variants, not one polished comp.
- Annotate the trade-off of each variant in one line.
- Select one and explicitly discard the others.
- Do not introduce color until hierarchy and grouping are resolved.

## 3. Do not design too much

You do not need to design every feature and edge case before implementation. In
fact, trying to do so is usually counterproductive because edge cases are hard to
imagine in the abstract:

- What does the screen look like with 2,000 contacts?
- Where does the form error message go?
- What does the calendar look like with two overlapping events?

These are easier to solve in a working interface than in a design tool.

### Work in cycles

1. Design a simple version of the next feature.
2. Build it for real.
3. Use it and discover the unexpected complexity.
4. Fix the design in the working interface.
5. Iterate until no obvious problems remain.
6. Return to design mode for the next feature.

Building early makes the real constraints visible. The interface becomes the
sketch.

### Be a pessimist

Do not imply functionality you are not ready to build. A comment system with an
"attachments" section looks complete, but if attachments turn out to be much
more work than expected, the entire feature may be blocked. A comments-only
version would still have shipped.

When designing a new feature, expect it to be harder to build than it looks.
Design the smallest useful version you can ship. Put every nice-to-have in a
later phase.

### Agent procedure

- Write an explicit "ship now" list and a "later" list.
- For each deferred item, ensure the current UI does not promise it.
- Remove disabled or fake controls that suggest unavailable functionality.
- If a feature is required to make the core job usable, keep it; otherwise defer
  it.

### Failure modes

- Designing settings, permissions, onboarding and edge cases before the core
  action works.
- Showing an attachment button that does nothing.
- Building a complex empty state for data that cannot exist yet.
- Treating a design mockup as a contract for every future state.

## 4. Choose a personality

Every interface has a personality, whether chosen or accidental. A banking site
may feel secure and professional; a new consumer app may feel fun and playful.
Personality is not hand-wavy: a few concrete choices determine most of it.

### Font choice

| Direction | Typeface direction | Effect |
| --- | --- | --- |
| Elegant, classic, editorial | Serif | Craft, tradition, seriousness, sophistication |
| Playful, friendly, soft | Rounded sans serif | Approachability, warmth, energy |
| Plain, neutral, utilitarian | Neutral sans serif | Content and product lead; low stylistic noise |
| Technical, precise, modern | Geometric or grotesque sans | Clarity, engineering, confidence |

For UI work, a neutral sans is the safest default. A serif or display face can
carry the brand in headlines while the UI stays neutral. Do not use a display
face for small UI text just because it looks distinctive at large sizes.

### Color

Color psychology is less reliable than observing how a color actually feels in
context. Use it as a prompt, not a formula.

| Color direction | Common association | Caution |
| --- | --- | --- |
| Blue | Safe, familiar, trustworthy | Can feel generic or corporate |
| Gold / amber | Expensive, sophisticated, warm | Can feel dated or low-contrast |
| Pink / magenta | Fun, youthful, not serious | Can conflict with regulated or serious products |
| Green | Growth, health, positive, money | Can read as "success" even when used decoratively |
| Red | Urgency, danger, passion | Reserve for destructive/error unless brand-led |
| Purple | Creative, premium, technical | Can feel cold or overly "startup" |
| Teal / cyan | Fresh, digital, calm | Can be hard to make accessible on white |

Pick colors by looking at the whole composition, not by matching a psychology
chart. A blue can feel cold in one palette and warm in another.

### Border radius

| Radius | Personality | Consistency note |
| --- | --- | --- |
| None / 0 | Serious, formal, editorial, brutalist | Hard edges everywhere; avoid accidental rounding |
| Small / 2-6px | Neutral, professional, precise | The safest default for productivity UI |
| Medium / 8-12px | Friendly, modern, approachable | Common for cards, inputs and buttons |
| Large / 16px+ | Playful, soft, consumer | Can make dense UI feel toy-like |
| Pill | Casual, friendly, tag-like | Treat as a separate shape language |

Mixing square and rounded corners in the same interface almost always looks
worse than committing to one. If you mix, make it a deliberate hierarchy (for
example, rounded cards with pill buttons), not random variation.

### Language

Words are part of the design. A formal tone feels official and professional; a
casual tone feels friendlier and more human. The difference is often more
powerful than a font or color change.

| Context | Formal | Casual |
| --- | --- | --- |
| Empty state | "No documents have been created." | "Nothing here yet. Create your first doc." |
| Destructive action | "Delete this record?" | "Delete this record? This can't be undone." |
| Success | "Changes saved successfully." | "Saved. You're all set." |
| Error | "The request could not be completed." | "That didn't work. Try again." |

Choose one tone and apply it consistently across buttons, labels, errors, empty
states, notifications and help text. A friendly headline above a bureaucratic
error message feels incoherent.

### Deciding what you actually want

- Start with a gut feeling if you have one.
- If not, look at products used by the people you want to reach. If they are
  serious business tools, a serious interface may fit; if they are playful, a
  warmer direction may fit.
- Do not borrow too directly from a competitor. You do not want to look like a
  second-rate version of something else.
- Write a one-line personality statement and use it to settle later debates:
  "Calm, precise and trustworthy, with warmth in the copy."

### Agent procedure

1. Ask for three adjectives or infer them from the product and audience.
2. Map each adjective to concrete choices: font category, hue/temperature,
   radius, language tone.
3. Write a short "personality contract" and check every new component against
   it.
4. If a choice does not express the contract, remove it or make it neutral.
5. Do not mix two personalities unless one is clearly subordinate (for example,
   playful marketing site and restrained product UI).

### Failure modes

- "Modern" as the only direction, resulting in a generic sans, blue primary and
  rounded cards.
- A playful display font in dense table UI.
- Formal copy in a friendly consumer app, or jokes in a destructive dialog.
- Square cards, pill buttons and circular avatars with no rationale.
- Copying a competitor's palette and type, then wondering why the product feels
  derivative.

## 5. Limit your choices with systems

Unlimited options feel liberating but are paralyzing. Minor decisions become
torture because there is always more than one right answer:

- 12px or 13px?
- 10% or 15% opacity?
- 24px or 25px avatar?
- Medium or semibold?
- 18px or 20px margin?

When two options are both acceptable, the cost is not the pixels; it is the
decision fatigue and the inconsistency that follows.

### Define systems in advance

Instead of reaching for a color picker or tweaking one pixel at a time, start
with a smaller set of options:

- 8-10 shades per color family.
- A restrictive type scale.
- A spacing and sizing scale.
- A small set of font weights.
- A small set of line-heights.
- A fixed set of shadows.
- A fixed set of radii.
- A fixed set of border widths.
- A fixed set of opacity levels.

You do the hard work of choosing the initial values once, then reuse them. The
upfront cost is repaid every time you design a new piece of UI.

### Design by process of elimination

A constrained system makes decisions easier because there are fewer "right"
answers. For an icon size, suppose the scale offers 12px, 16px, 24px and 32px:

1. Guess the most likely value, for example 16px.
2. Compare it with the values on either side: 12px and 24px.
3. Usually two options look obviously wrong. If the middle one is best, you are
   done.
4. If an outer option looks best, use it as the new middle and compare its
   neighbors.
5. Stop when the choice is clearly better than both neighbors.

This works for anything with a defined system: type sizes, spacing, radii,
shadows, icons, control heights.

### Systematize everything

Build systems for anything where you keep laboring over a low-level decision:

- Font size.
- Font weight.
- Line-height.
- Color.
- Margin.
- Padding.
- Width.
- Height.
- Box shadows.
- Border radius.
- Border width.
- Opacity.
- Icon sizes.
- Control heights.
- Content widths.
- Breakpoints.

You do not have to define every system before starting. Approach design with a
system-focused mindset: when you make a new decision, ask whether it should
become a reusable token. Avoid making the same minor decision twice.

### Agent procedure

- Before styling, list the systems the task needs.
- If the project provides tokens, use them. If not, define the minimum set once.
- When a value is not in the system, choose the nearest token or deliberately add
  a new token with a name and use case.
- Never introduce a one-off value silently. Record it or remove it.
- When comparing options, use the elimination method rather than tweaking
  endlessly.

### Failure modes

- A "design system" that is only a color palette; spacing and type remain
  arbitrary.
- Adding a new shade because the existing one is 2% off.
- Using 37 different font sizes because each screen was designed in isolation.
- Treating a token as a suggestion and overriding it locally.
- Defining so many tokens that the system is as unlimited as no system.

## Process Checklist

Before moving from design to implementation:

- [ ] The feature has a named user job and primary action.
- [ ] The shell is deferred unless it is required by the job.
- [ ] At least one low-fidelity exploration happened without color.
- [ ] The scope has an explicit "later" list.
- [ ] The UI does not promise unbuilt functionality.
- [ ] The personality is stated in three adjectives and mapped to concrete
      choices.
- [ ] Font, color, radius and language choices are consistent.
- [ ] Spacing, type, color, radius, shadow and border systems exist or are
      inherited.
- [ ] No value was chosen by endless one-pixel tweaking.
- [ ] The smallest useful version is shippable.

## Related References

- [Hierarchy](hierarchy.md) for what to emphasize once the feature is framed.
- [Layout and spacing](layout-and-spacing.md) for the spacing system in
  practice.
- [Typography](typography.md) and [color](color.md) for the detailed
  systems.
- [Audit playbook](audit-playbook.md) when the process is being applied to an
  existing screen.
