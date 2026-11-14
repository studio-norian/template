# Building Complete Interfaces

Use this synthesis with [layout](components-layout.md), [inputs](components-inputs.md),
[content](components-content.md), [overlays](components-overlays.md) and the exact
component pages in [catalog](catalog.md). These are implementation heuristics, not
additional Mantine APIs.

For ready-made compositions also consult [Mantine UI adaptation](ui-patterns.md) and
the [pattern catalog](ui-catalog.md). Application UI supplies workspace elements,
Page Sections supplies complete page blocks, and Blog UI supplies editorial layouts.
Use the actual TSX/CSS/helper files as a starting point, then apply this workflow.

## 1. Establish the interaction model

Identify the page title, primary action, secondary actions, navigation context and
data owner. Write the visible states before composing JSX: initial/loading, populated,
empty-first-use, filtered-no-results, recoverable failure and submission-in-progress.
Use realistic labels and content lengths. Don't invent product actions that are not
part of the request just to fill a dashboard.

## 2. Compose the hierarchy

- Application frame: AppShell only when persistent shell regions are needed.
- Page width: Container or deliberate fluid content area.
- Vertical rhythm: Stack with a small consistent set of spacing tokens.
- Horizontal action row: Group; use Flex for responsive direction/wrapping control.
- Equal card columns: SimpleGrid; asymmetric composition: Grid/Grid.Col.
- Surfaces: Paper or Card; use Card.Section only when its edge treatment is intended.
- Dense data: semantic Table with headings/caption and a scroll strategy.
- Action emphasis: one clear primary Button, secondary variants, named icon actions.

Choose semantic elements, not just appearances. A clickable card can contain an
explicit link/action rather than becoming a nested interactive container. Use actual
heading order, navigation landmarks and labels. Keep title, summary, status and
actions visually distinct without introducing a unique style for every element.

## 3. Define behavioral contracts

Keep draft state with the form owner, selection with the list owner and persisted data
with the domain service/store. Use useDisclosure for transient panels rather than a
global store by default. Specify what happens when closing a dirty editor, switching
records, retrying a failed request or receiving a stale async result.

For an edit flow: open from a named control → initialize draft → validate → submit
through the real API/native boundary → show pending → show errors or update accepted
data → close/retain according to requested behavior → return focus. Don't dismiss a
dialog before a failed save can be explained. Return the async promise to form.onSubmit
when relying on form.submitting.

## 4. Style consistently

Start with theme tokens and default props; add CSS Modules only for feature-specific
layout/states. Use shared semantic surface/text/border variables in both schemes.
Keep interactive target sizes usable at the project's density. Add meaningful icons
only where they help recognition; pair unfamiliar iconography with labels.

## 5. Verify complete states

| State | Useful pattern | Check |
| --- | --- | --- |
| Initial loading | Skeleton matching expected layout | No misleading empty-state flash or layout jump. |
| Background update | Local Loader/status | Existing content remains understandable. |
| Blocking operation | Disabled relevant controls + progress | LoadingOverlay alone doesn't prevent keyboard actions. |
| First-use empty | EmptyState with one relevant next action | Distinguish no records from no search matches. |
| Failure | Alert or field errors with retry | Explain the failed operation; retain useful user input. |
| Success | Updated content + optional notification | Feedback doesn't rely solely on a disappearing toast. |
| Partial selection | Checkbox indeterminate + ActionBar | Visible count, clear selection and stable IDs. |

Exercise Tab/Shift-Tab, Enter/Space, Escape and widget-specific arrows. Verify focus
after save/cancel/removal, short/narrow windows, zoom, long labels, reduced motion,
both schemes and the actual WebView. Browser/native file and clipboard behavior need
real runtime checks. Do not report implemented persistence if only UI state changes.
