# Component Recipes

Practical applications of the book's principles to common interface surfaces.
These recipes are derived guidance, not a chapter of *Refactoring UI*. Adapt them
to the project's existing components and tokens.

Use a recipe when you are building or reviewing one of these surfaces. For the
underlying reasoning, follow the links into the topic references.

## How to use a recipe

1. Read the goal and hierarchy.
2. Apply the layout and type defaults from the project's tokens.
3. Add color, depth and states only after hierarchy is clear.
4. Check the pitfalls before calling it done.
5. Verify at 400px, 768px and desktop.

## 1. App shell and navigation

**Goal:** Give access to major areas without competing with the current task.

**Hierarchy:**

- The current page content is primary.
- Navigation is secondary chrome; the active item is the only navigation element
  that should be strongly emphasized.
- Account, help and secondary utilities are tertiary.

**Layout:**

- Sidebar: fixed width (for example 240-280px) with a collapsible narrow mode.
  Do not give it a percentage width that grows on ultrawide screens.
- Top bar: full width is fine; its content should align with the page container.
- Main content: fluid, with a max-width for reading and forms.
- Use the spacing scale for nav item padding and section gaps.

**Type and color:**

- Nav labels: 13-15px, normal or medium weight.
- Inactive items: mid-contrast text; active item: darker text plus a background,
  accent bar or icon.
- Do not give every nav item a colored icon. If icons are used, keep them
  consistent and softer than the labels.
- If the sidebar has a background, check that it does not compete with the main
  content. Removing the background is often better.

**States:**

- Hover, focus-visible, active and collapsed.
- Current item must be obvious without relying on color alone.
- Keyboard order follows visual order.
- Mobile: drawer or bottom navigation with a clear close/return path.

**Pitfalls:**

- Designing the shell before any feature.
- A sidebar that grows to 400px on wide screens.
- Active state only a subtle color change.
- Nav items with heavier icons than labels.
- A top bar that spans the full width while the content is narrow, with no
  alignment relationship.

## 2. Page header

**Goal:** Orient the user, state the page's purpose and expose the primary
action.

**Hierarchy:**

- Page title: clear but not necessarily huge.
- Description: secondary, one or two lines.
- Primary action: one solid button, aligned with the title block.
- Secondary actions: outline, text or overflow.
- Breadcrumbs/back: tertiary.

**Layout:**

- Title block and actions on one row at desktop; stack at narrow widths.
- Align the title and action on the baseline or center, not with an arbitrary
  offset.
- Keep the header width consistent with the content below.
- Use 16-24px between title and description; 24-32px below the header.

**Type:**

- Title: 24-30px, semibold.
- Description: 14-16px, secondary color, max 60-75ch.
- Breadcrumbs: 12-14px, tertiary.

**Pitfalls:**

- A 48px page title that pushes the content below the fold.
- Three primary actions in the header.
- Description as long as a paragraph.
- Actions floating far right on ultrawide screens, disconnected from the title.
- `h1` styling based on browser defaults.

## 3. Forms

**Goal:** Make it obvious what to enter, what is required, what went wrong and
what happens next.

**Hierarchy:**

- Field label: clear, close to the input.
- Input: the main interaction.
- Helper text: secondary, close to the input.
- Error: prominent but not louder than the field label.
- Primary submit: one solid action.
- Cancel/reset: secondary or tertiary.

**Layout:**

- Single column for most forms; do not spread fields across a wide row unless
  they are genuinely related and short.
- Max-width around 400-560px for the form; use a supporting column for help or
  context on wide screens.
- Label-to-input gap: 4-8px.
- Field-to-field gap: 24-32px.
- Group related fields with a fieldset and a group heading.
- Use a spacing scale; do not let every field have a different gap.

**Type:**

- Labels: 13-14px, medium weight, primary or secondary contrast.
- Inputs: 16px on mobile to avoid zoom; 14-16px on desktop.
- Helper/error: 12-14px.
- Placeholder is not a label. Keep a visible label.

**Color and depth:**

- Inputs should look inset or clearly bounded. Use a border and/or subtle inset
  shadow consistent with the design system.
- Focus: visible ring with sufficient contrast, not just a border color change.
- Error: red plus text and icon; `aria-invalid` and an error message.
- Disabled: visibly different but still readable.

**States:**

- Default, hover, focus, filled, disabled, read-only, error, success, loading.
- Required vs optional must be explicit.
- Submission: disable only when necessary; show progress; preserve entered data
  on error.
- Long values, long labels and long error messages.

**Pitfalls:**

- Ambiguous spacing that makes labels look attached to the wrong input.
- Placeholder-only labels.
- Error indicated only by a red border.
- A two-column form that breaks at 600px.
- Submit and cancel both solid.
- A reset button next to save with equal emphasis.

## 4. Buttons and action bars

**Goal:** Make the next action obvious and rank alternatives.

**Hierarchy:**

- One primary button per view or section.
- Secondary actions: outline or lower-contrast fill.
- Tertiary actions: link-style or overflow.
- Destructive: secondary/tertiary until a confirmation step.

**Layout:**

- Group related actions with 8-12px gaps.
- Separate the action group from content with 24-32px.
- Keep button heights consistent within a group.
- Do not stretch buttons to fill width unless the layout requires it.

**Type:**

- 14-16px, medium or semibold.
- Sentence case by default; all-caps needs letter-spacing and a reason.
- Keep labels short and verb-led: "Save changes", "Create project".

**Color and depth:**

- Primary: solid brand color with verified text contrast.
- Secondary: outline or tinted surface.
- Tertiary: text button with clear hover/focus.
- Destructive: red when confirmed; not automatically the loudest button.
- Use elevation sparingly; a button does not need a modal-sized shadow.

**States:**

- Hover, focus-visible, active/pressed, disabled, loading.
- Loading preserves width and label context.
- Disabled must not be the only explanation for why an action is unavailable.

**Pitfalls:**

- Five solid buttons in a toolbar.
- A red delete button as the most prominent action on a settings page.
- Icon-only buttons without accessible names or tooltips.
- Buttons with no focus ring.
- A pressed state that looks identical to hover.

## 5. Cards and list rows

**Goal:** Group related information into a scannable unit with a clear entry
point.

**Hierarchy:**

- Title or primary value: strongest.
- Supporting metadata: secondary.
- Actions: tertiary until hover/focus, unless the row's purpose is action.
- Image/avatar: supports recognition; do not let it dominate the text.

**Layout:**

- Card padding: 16-32px from the scale.
- Title-to-body: 8-12px.
- Body-to-actions: 16-24px.
- Consistent card heights within a row; use flex/grid alignment, not fixed
  heights that clip content.
- List rows: 12-16px vertical padding, consistent leading.
- Use a max-width or grid min/max rather than stretching cards indefinitely.

**Type:**

- Card title: 16-20px, semibold.
- Body: 14-16px, secondary.
- Metadata: 12-14px, tertiary.
- Numeric values: tabular figures if compared.

**Color and depth:**

- Prefer a background difference, subtle border or small shadow, not all three.
- Hover elevation only if the card is clickable.
- Keep the card surface quieter than its primary content.
- If every card has an accent border, none of them is emphasized.

**States:**

- Hover/focus for interactive cards.
- Selected state with more than color.
- Empty/loading skeleton that matches the final layout.
- Long titles, missing images, broken images.

**Pitfalls:**

- Card with border, shadow and a different background.
- Every card the same visual weight on a dashboard.
- Metadata as loud as the title.
- Actions visible on every row, creating noise.
- Fixed height clipping a two-line title.

## 6. Tables

**Goal:** Support comparison and scanning across many rows.

**Hierarchy:**

- Column headers: labels, secondary contrast, clear alignment.
- Primary cell (name/title): strongest.
- Numeric values: right-aligned, tabular.
- Row actions: quiet until hover/focus.
- Selection: visible but not overpowering.

**Layout:**

- Use a fluid table with a min-width; allow horizontal scroll rather than
  crushing columns.
- Row height: 40-56px depending on density.
- Cell padding: 12-16px horizontal, 8-12px vertical.
- Sticky header for long tables.
- Do not use a grid of cards when comparison across rows is the job.

**Type:**

- Header: 11-13px, medium, uppercase only with letter-spacing or sentence case.
- Cells: 13-15px.
- Numbers: right-aligned, tabular figures.
- Long text: truncate with a tooltip or allow wrapping intentionally.

**Color and depth:**

- Use row separators sparingly; a subtle border or alternating surface.
- Selected row: background plus checkmark or accent.
- Status: color plus label/icon.
- Avoid zebra striping unless it genuinely helps density.

**States:**

- Sortable columns with direction indicators.
- Hover, selected, focused row.
- Empty, loading, error, partial data.
- Bulk selection and its action bar.
- Pagination or virtual scrolling for large datasets.

**Pitfalls:**

- Left-aligned numbers.
- Every cell bold or colored.
- A table with 12 equal-width columns and no hierarchy.
- Row actions that shift layout on hover.
- Horizontal scrolling on mobile with no affordance.

## 7. Modals and dialogs

**Goal:** Focus attention on a decision or short task without losing context.

**Hierarchy:**

- Title: clear and specific.
- Body: the decision or form.
- Primary action: one.
- Cancel/close: secondary or tertiary.
- Destructive confirmation: red primary only in the confirming dialog.

**Layout:**

- Max-width around 480-640px for a simple dialog; wider for complex content.
- Padding: 24-32px.
- Title-to-body: 8-12px.
- Body-to-actions: 24-32px.
- Actions right-aligned or full-width on mobile, consistently.
- Do not nest dialogs.

**Type:**

- Title: 18-24px, semibold.
- Body: 14-16px, readable measure.
- Actions: 14-16px.

**Color and depth:**

- Highest elevation in the interface; use the largest shadow level.
- Backdrop: dark, low-contrast enough to focus but not pure black unless the
  design calls for it.
- Keep the dialog surface distinct from the page in dark mode.

**States:**

- Open/close, focus trap, escape, backdrop click policy, loading, error.
- Destructive confirmation with the object named.
- Scrollable content with sticky header/footer if long.

**Pitfalls:**

- A modal with a smaller shadow than a dropdown.
- Two primary actions.
- Closing on backdrop click for destructive or data-loss dialogs.
- No focus trap or focus return.
- A wall of text with no clear decision.

## 8. Empty, loading and error states

**Goal:** Make the system's state understandable and give the next step.

**Empty state:**

- Explain the feature's value in one sentence.
- One primary action.
- Optional illustration or icon that relates to the feature.
- Hide tabs, filters and bulk actions that cannot work.
- Keep the state within the normal content area; do not make it a tiny centered
  message in a huge void.

**Loading state:**

- Match the final layout with skeletons or a clear progress indicator.
- Avoid layout shift.
- For short waits, prefer a subtle spinner; for content, prefer skeletons.
- Do not show a blank screen with no feedback.

**Error state:**

- Say what happened in plain language.
- Preserve user input.
- Give a recovery action: retry, edit, contact support.
- Distinguish validation errors from system errors.
- Use color plus icon/text.

**Partial state:**

- Show what is available and what failed.
- Do not let one failed widget break the whole page.
- Provide retry at the widget level when possible.

**Pitfalls:**

- "No data" with no action.
- A full-page spinner for a small widget.
- An error that blames the user or exposes a stack trace.
- Hiding all chrome in an empty state but leaving a dead search bar.
- A loading skeleton with a different layout from the final content.

## 9. Dashboards and metric cards

**Goal:** Answer a small set of questions at a glance, not display every number.

**Hierarchy:**

- The most important metric or trend is primary.
- Supporting metrics are secondary.
- Labels are supporting, not the main event.
- Filters and date ranges are controls, not content.

**Layout:**

- A small number of cards, not a wall of equal tiles.
- Use a grid with min/max widths; do not stretch cards to fill ultrawide
  screens.
- Align metric values on a consistent baseline.
- Group related metrics; separate sections with space, not borders everywhere.

**Type:**

- Metric value: large, semibold, tabular figures.
- Label: smaller, secondary.
- Change/trend: clear sign, icon and color.
- Units: smaller and lighter than the number.

**Color:**

- Use color for state and category, not decoration.
- Positive/negative must include an arrow or sign, not just green/red.
- Charts need contrast or line-style differentiation, not only hue.
- Avoid ten saturated colors on one screen.

**Pitfalls:**

- Every card identical, so nothing is primary.
- Labels bolder than values.
- A dashboard that requires scrolling to find the one important number.
- Red/green alone for trends.
- Decorative charts with no decision attached.

## 10. Authentication screens

**Goal:** Get the user through a short, high-trust task with minimal distraction.

**Hierarchy:**

- The form is primary.
- The brand is supporting, not a giant hero that pushes the form below the fold.
- One primary submit.
- Secondary links (forgot password, create account) are tertiary.

**Layout:**

- Narrow form, max-width around 360-440px.
- Center the form in the available space, but do not center long helper text.
- Keep labels visible; avoid placeholder-only fields.
- Social login buttons are secondary unless the product is social-first.
- On mobile, ensure the keyboard does not cover the submit button.

**Type:**

- Title: 24-30px.
- Body/help: 14-16px.
- Inputs: 16px on mobile.
- Errors: specific and close to the field.

**Color and depth:**

- A calm background; avoid a busy image behind the form unless contrast is
  protected.
- One brand accent; do not use five social button colors at full saturation.
- Focus rings visible on the form surface.

**States:**

- Submitting, error, success, locked account, expired link, password visibility.
- Caps-lock warning if relevant.
- Loading on the submit button, not a full-page spinner.

**Pitfalls:**

- A marketing hero that makes the form hard to find.
- Tiny 12px inputs on mobile.
- Error message only at the top of the form.
- Social buttons larger and louder than the main sign-in.
- No way back from "forgot password".

## 11. Settings pages

**Goal:** Let users change preferences safely with clear grouping and feedback.

**Hierarchy:**

- Section title: secondary to the settings themselves.
- Setting label: clear.
- Current value/control: primary within the row.
- Description: secondary.
- Save: primary for the page or section.
- Destructive/reset: tertiary and separated.

**Layout:**

- Narrow form column, optionally with a section nav.
- Group related settings with headings and space, not a border around every row.
- Row layout: label/description left, control right on desktop; stacked on mobile.
- Use consistent row heights and alignment.
- Max-width for descriptions; do not let helper text run across the page.

**Type:**

- Section title: 16-20px, semibold.
- Setting label: 14-16px, medium.
- Description: 13-14px, secondary.
- Control text: 14-16px.

**Color and depth:**

- Use background differences or spacing to separate sections.
- Save bar can be sticky; give it elevation only if it floats over content.
- Destructive actions: red text/button, separated from routine settings.

**States:**

- Dirty, saving, saved, error, disabled by policy.
- Unsaved changes warning when navigating away.
- Optimistic vs confirmed save must be clear.
- Toggle/checkbox states must not rely on color alone.

**Pitfalls:**

- Every setting in its own bordered card.
- Save buttons repeated after every row.
- A reset button next to save with equal emphasis.
- Labels and descriptions at the same contrast.
- No feedback after saving.

## 12. Marketing hero and feature sections

**Goal:** Communicate value quickly and lead to one action.

**Hierarchy:**

- Headline: primary.
- Supporting copy: secondary, short.
- Primary CTA: one.
- Secondary CTA: one at most, quieter.
- Social proof/features: supporting.

**Layout:**

- Constrain the headline and copy; do not stretch across 1440px.
- Use a 2-column layout when there is a real product visual; stack on mobile.
- Keep the CTA near the value proposition.
- Use generous section spacing from the scale.

**Type:**

- Headline: 36-72px depending on viewport and length.
- Body: 16-20px, 45-75ch.
- Eyebrow: 12-14px, uppercase with letter-spacing if used.
- Avoid centered paragraphs longer than 2-3 lines.

**Color and depth:**

- One accent color for CTAs and key highlights.
- Background decoration low contrast.
- Product screenshots at readable sizes; do not shrink a dense desktop UI.
- Text over images needs overlay/contrast treatment.

**Pitfalls:**

- A carousel of messages, so no single value proposition.
- Three equal CTAs.
- A hero image that is a tiny, unreadable screenshot.
- Centered body copy spanning the page.
- Decorative gradients competing with the CTA.

## 13. Alerts, badges and toasts

**Goal:** Communicate status without hijacking the task.

**Hierarchy:**

- Message: primary within the component.
- Action (retry/dismiss): secondary.
- Icon: supporting, not larger than the message.

**Color:**

- Semantic color plus icon and text.
- Error red, warning amber, success green, info blue.
- Use a light tinted background with dark text where possible; avoid heavy
  saturated blocks for routine messages.
- Do not rely on color alone.

**Layout:**

- Padding 12-16px; icon-to-text 8-12px.
- Toast: bottom or top corner, max-width, stacked with spacing.
- Badge: small, high contrast, not a button unless interactive.

**States:**

- Dismiss, retry, auto-dismiss timing, reduced motion.
- Toasts must not be the only place a critical error appears.
- Screen-reader announcement for dynamic messages.

**Pitfalls:**

- A red alert for a neutral message.
- A toast that disappears before it can be read.
- A badge with 10 colors and no legend.
- An alert with three actions.

## 14. Search, filters and tabs

**Goal:** Help users narrow content without making the controls louder than the
content.

**Hierarchy:**

- The results/content are primary.
- Search input is a strong secondary control.
- Filters and tabs are secondary/tertiary.
- Clear/reset is tertiary.

**Layout:**

- Search input width based on expected query length, not full page width.
- Filters in a row or collapsible panel; keep applied filters visible as chips.
- Tabs aligned with the content they switch; active tab obvious.
- Use spacing to group search, filters and view controls.

**Type:**

- Controls: 14-16px.
- Applied filter chips: 12-14px.
- Result counts: secondary.

**States:**

- Focus, active filter, no results, loading, error, cleared.
- Active tab must not rely on color alone.
- Keyboard navigation for tabs and menus.

**Pitfalls:**

- A search bar spanning the entire page.
- Filter controls more prominent than results.
- No indication of which filters are applied.
- Tabs that look like buttons and buttons that look like tabs.
- Empty search results with no recovery suggestion.

## Recipe Checklist

- [ ] The surface has one clear primary action or focus.
- [ ] Layout uses fixed/max widths where content has an optimal size.
- [ ] Spacing comes from the scale and groups are unambiguous.
- [ ] Type roles map to the type scale.
- [ ] Color roles are semantic and contrast is verified.
- [ ] Depth is purposeful and consistent with elevation.
- [ ] Empty, loading, error and long-content states exist.
- [ ] Keyboard, focus and screen-reader behavior are preserved.
- [ ] The component works at 400px, 768px and desktop.
- [ ] The result has a deliberate personality, not just default styling.

## Related References

- [Hierarchy](hierarchy.md)
- [Layout and spacing](layout-and-spacing.md)
- [Typography](typography.md)
- [Color](color.md)
- [Depth](depth.md)
- [Images](images.md)
- [Finishing touches](finishing-touches.md)
- [Audit playbook](audit-playbook.md)
