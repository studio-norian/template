# Content and UX Guide

Read when designing or changing user flows, screens, states or user-facing copy.
This guide defines the template's current user jobs, flow expectations, state
coverage and content style. The starter has no product-specific domain: replace
or extend these assumptions when adding real product features, and keep this
guide authoritative for copy and flow decisions.

## Actors and jobs

| Actor                        | Job                                                              | Success signal                                                               |
| ---------------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Desktop or web app user      | Orient in the workspace and move to the task area                | Reaches Home, Items or Settings without hunting; current location is visible |
| Items user                   | Create, find, edit and delete local records                      | Record persists across reload; search and validation give clear feedback     |
| Preferences user             | Choose language, theme and sidebar layout and recover defaults   | Changes apply immediately and persist; reset restores defaults after reload  |
| Returning user after failure | Recover from bad local data, storage failure or an unknown route | Sees what happened, keeps useful work and has a clear retry or exit action   |

## Flows

### Global entry and navigation

1. The app boots into the persisted language, theme and sidebar layout, falling
   back to safe defaults when storage is invalid.
2. The workspace shell shows primary navigation (Home, Items, Settings), theme
   and language controls, and the current page in the main region.
3. On narrow widths navigation moves into the mobile drawer; opening Settings or
   any route closes the drawer.
4. Unknown routes show a not-found explanation with a primary link back to Home.

### Items

1. **Empty:** explain the value of items, keep unusable list controls hidden and
   offer `New item` as the primary action.
2. **Create:** open the inline form, focus the first field, validate on submit,
   create the item and show a success toast while keeping the new item selected.
3. **Validate:** show field errors inline, move focus to the first invalid field
   and keep the draft in place.
4. **List/search:** show search only when items exist; distinguish first-use
   empty from no-match results; selecting an item opens its detail editor.
5. **Edit/save:** save changes, keep selection stable, confirm with a toast and
   keep edits visible after reload.
6. **Delete:** open a confirmation modal naming the item and consequence; Escape
   or Cancel returns focus to the trigger; deletion persists after reload.
7. **Storage failure:** preserve the draft or pending deletion, show an inline
   alert and allow retry without clearing input.

### Settings

1. Appearance choices apply immediately and persist.
2. Language changes translate the interface and update the document language;
   Spanish is a longer locale and must wrap without clipping.
3. Sidebar preference persists and resets with other preferences.
4. Reset restores defaults (language, color scheme and layout) and survives a
   reload; the reset action is secondary, not destructive red.

## State coverage matrix

| View         | Empty                     | Loading                | Error / recovery                                                                                                            | Success / long content                                                               |
| ------------ | ------------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Home         | N/A                       | Route loading fallback | Route error boundary with retry                                                                                             | Normal dashboard; localized copy                                                     |
| Items        | `EmptyState` + `New item` | Route loading fallback | Broken stored data resets with explanation; storage failure inline alert with retry; failed delete stays retryable in modal | Populated list with long titles/descriptions and long Spanish labels; success toasts |
| Settings     | N/A                       | Route loading fallback | Route error boundary; invalid stored preferences fall back to defaults                                                      | Persisted theme/language/sidebar; reset; long locale copy                            |
| Not found    | N/A                       | N/A                    | `404` explanation + `Back to home`                                                                                          | N/A                                                                                  |
| Global error | N/A                       | N/A                    | Providerless fallback with retry and home link                                                                              | N/A                                                                                  |

For every new feature, extend this matrix with primary, empty, loading, error,
success, partial and long-content states before implementation.

## Content style

Voice: follow the active profile's personality in
[design style profiles](design-style.md) (the default is **calm, precise and
approachable**). Copy should help a busy user act without sounding robotic or
salesy; the copy mechanics below stay constant across styles.

- Use sentence case for headings, labels, buttons and messages.
- Prefer concrete verbs and plain words: "Save changes" over "Submit", "Try
  again" over "Retry operation".
- Keep button labels short and name the outcome; destructive confirmation
  buttons state the action and object ("Delete item", not "OK").
- Labels name the field or setting; placeholders show examples, not labels.
- Explain errors with what happened, the consequence and the next step. Keep the
  user's draft; never blame the user.
- Empty states explain the value and offer one next action. No-match states say
  what was not found and keep the search input available.
- Toasts confirm completed actions briefly and may include the affected item;
  failures and validation must remain visible inline.
- Avoid idioms, jokes that do not translate, unexplained abbreviations, "please"
  filler and exclamation marks. Keep tone consistent across languages.
- Support both locales in `lib/i18n/locales/{en,es}/common.json`; keep keys and
  interpolation variables aligned (`npm run check:i18n`). Use interpolation for
  values instead of concatenating translated fragments.

### Message patterns

| Situation                | Pattern                                              | Example                                                                    |
| ------------------------ | ---------------------------------------------------- | -------------------------------------------------------------------------- |
| Primary action           | Verb + object                                        | "New item", "Save changes"                                                 |
| Field label              | Short noun                                           | "Title", "Language"                                                        |
| Validation error         | Specific constraint + fix                            | "Title is required"                                                        |
| Storage error            | What failed + consequence + retry                    | "Changes could not be saved locally. Check browser storage and try again." |
| Empty state              | Value + one action                                   | "No items yet" + "Create the first item..." + "New item"                   |
| No match                 | What is empty + keep context                         | "No items match your search."                                              |
| Destructive confirmation | Action + irreversibility/consequence + named buttons | "Delete item" + "This action cannot be undone..."                          |
| Toast                    | Outcome + affected item                              | "Item created" + "Shopping was saved locally."                             |

## Accessibility content rules

- Icon-only controls have a translated accessible name (`aria-label`) and a
  visible tooltip (`title`) that match.
- Decorative icons are hidden from assistive technology; meaning never depends
  on an icon or color alone.
- Form errors are connected to inputs (Mantine error/`aria-invalid`) and route
  loaders, alerts and toasts use appropriate status/alert roles.
- Keyboard labels, focus order and visible focus match what sighted users see;
  verifying these requires runtime checks, not copy review alone.

## Updating this guide

When adding a feature, update actors/jobs, flows, the state matrix and any new
message pattern here. Record approved visual or accessibility deviations in the
approved deviations registry in [UI patterns](ui-patterns.md).
