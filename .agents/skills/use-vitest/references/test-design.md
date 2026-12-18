# Test Design and React

Official sources: [React Testing Library API](https://testing-library.com/docs/react-testing-library/api/),
[queries](https://testing-library.com/docs/queries/about/),
[async methods](https://testing-library.com/docs/dom-testing-library/api-async/),
and [Vitest mocking](https://vitest.dev/guide/mocking.html).

## Units and assertions

- Separate arrange, act and assert. Use representative domain input, not duplicated
  implementation algorithms to calculate expected values.
- Test valid input, meaningful boundaries, invalid input and normalization where
  those are actual contracts. Use `it.each` when cases share the same assertion.
- Await asynchronous work and `.resolves`/`.rejects` assertions. For synchronous
  throws, pass a function to `expect`, not its already-evaluated result.
- Prefer precise return values/errors over truthiness. A schema test should check
  normalized output when transformation is part of its contract, not only success.
- Keep snapshots small and intentional; review changes instead of bulk accepting
  them. Avoid snapshots of entire Mantine trees or generated class names.

## React components

Use `render` from `testing/render.tsx` for Mantine UI, `screen` from Testing Library,
and a new `userEvent.setup()` instance per test. Await click/type/keyboard operations.
The shared wrapper supplies only its declared providers; add other owners explicitly.

| Need | Query/assertion |
| --- | --- |
| Accessible interaction | `getByRole` with `name`, or `getByLabelText` for inputs. |
| Present synchronously | `getBy...` followed by the relevant jest-dom assertion. |
| Appears asynchronously | Await `findBy...`. |
| Absent now | `queryBy...` with `not.toBeInTheDocument()`. |
| Async non-DOM outcome | `waitFor(() => expect(...))`; the assertion must throw until ready. |
| Scoped repeated controls | `within` a semantic region/list item. |

Use test IDs only when semantic selection cannot express the contract. A missing
accessible name can be an application defect, not a reason to switch to CSS selectors.
`screen` searches the document, including portals; container-only queries may miss them.

Keep side effects such as clicks outside `waitFor`, because its callback can run
multiple times. Do not sleep for a guessed duration. For asynchronous disappearance,
`waitForElementToBeRemoved` requires the element to exist when waiting starts; if an
awaited action already removed it, assert absence directly.

For controlled components, render a small stateful consumer or rerender with the new
value as appropriate; a callback spy alone will not update controlled props. Check
visible validation, disabled/pending behavior and recovery rather than only submission.

## Hooks and lifecycle

Prefer a component interaction when it expresses the requirement clearly. Use
Testing Library's `renderHook` for reusable hooks with a meaningful independent API.
Read current results through `result.current`; destructured old values are snapshots.
Use a wrapper for required contexts. `initialProps` are passed to the hook callback,
not to its provider wrapper; capture provider configuration in a wrapper factory.

Direct hook actions that trigger React updates may require awaited `act` from Testing
Library. Use `rerender` to exercise changed inputs and `unmount` to exercise disposal.
Assert released subscriptions or ignored stale results when those are the contract.
Do not assert render counts or mock React internals to prove business behavior.

## Representative project examples

Only in Example, consult `features/items/schemas/testing/item.test.ts` for data-contract tests.
In both modes use `components/shared/testing/error-state.test.tsx` for a Mantine interaction test.
These are project-root paths, not reusable source snapshots. Extend their patterns
with the actual component contract rather than copying names and assertions blindly.
