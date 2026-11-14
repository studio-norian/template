# State, Forms and External Data Ownership

Use with [forms](form.md), [API contracts](api-contracts.md), [hooks](hooks.md) and
[Next.js](nextjs.md). Load use-react-hook-form, use-zustand, use-zod or use-tauri2 only
when implementing the corresponding integration.

## Put each value with its owner

| Value | Normal owner |
| --- | --- |
| Opened popover/drawer, hover, local tab | Local React state/useDisclosure or the component's uncontrolled state. |
| Form draft, field errors/touched/dirty | One form library/instance. |
| Accepted record, remote/native loading and errors | TanStack Query over the generated native or real remote service boundary. |
| Shared cross-screen client state | Zustand when scope/lifetime warrants it; keep accepted query records in Query. |
| Shareable filter/page/sort | Router/URL only if the product requires navigable/shareable state. |
| User scheme preference | Mantine scheme manager; don't duplicate with an unrelated competing toggle store. |
| Native paths/handles, filesystem operations | Native service/IPC, not a browser File component by assumption. |

Derive filtered rows, counts and labels from canonical values unless a separate snapshot
is intentional. Do not mirror every form keystroke into Zustand and then back into
the form with effects; that creates conflicting resets and feedback loops.

## Record editing lifecycle

1. Load and validate the accepted record at the external boundary.
2. Create/initialize a draft for that record identity; don't overwrite edits with every
   background response. form.initialize is once-only, not a generic record switch.
3. Validate editable types; normalize into domain output at submission.
4. Capture the record/version/request identity and start one intended save operation.
5. On success apply accepted/canonical response and update the reset/dirty baseline.
6. On failure preserve draft and expose recoverable error; on record switch/disposal
   prevent a late completion from writing into a new editor.

A keyed form remount is useful when switching records should discard local draft;
confirm the feature's discard/preserve semantics first. If edits are allowed during
save, a response must not overwrite those newer edits. Simpler workflows can disable
the relevant fields while saving; don't silently assume this policy for every editor.

## Async search and selection

Keep query text, selected ID(s), option records and request status separate. Debounce
query-driven work if useful, cancel superseded requests where supported, and guard
late results even when cancellation isn't supported. Keep the selected label available
when fetched results no longer contain its ID. Distinguish loading, no matches and
request failure. Use Query for this project's async results; a generic result type
is not runtime validation.

For server-side search, decide whether the select's client filter should run on the
returned results; applying another filter can hide valid matches. Read the exact
OptionsFilter contract before replacing it. Selection limits, output truncation and
render virtualization are distinct behaviors.

## Tables and bulk actions

Use stable entity IDs, not row indices. Decide whether selection covers the current
page, filtered result or all records; show that scope with the selected count. Sort
before client pagination when that is the intended model. Reset/clamp page on filter
changes. Persist reordered IDs through the actual owner, with rejection/revert handling.
Don't present demo role selectors as authorization changes unless the real operation
is implemented and verified.

## Existing React Hook Form integration

Mantine UI does not require @mantine/form. For RHF use register with compatible native
event/ref inputs and Controller/useController for value-driven controls. Explicitly
map checked, value, onChange, onBlur, error and focus ref according to the component.
Do not double-register, pass undefined to a controlled value that expects null, or
coerce NumberInput's intermediate empty string to zero. Keep schema input/output types
aligned with form values and accepted submission. Read the concrete [recipes](recipes.md).

## Dates and scheduling boundaries

Define whether a value is a calendar date, local wall-clock datetime or global instant.
Formatting/localization is not timezone conversion. Schedule occurrence IDs differ
from series IDs; persisted edits need explicit occurrence/series intent. UI overlap
checks help interaction but do not replace validation by the authoritative service.

## Tauri and static Next.js

Call native APIs after mount/from events using the existing service layer. Normal web
preview may need an explicit available/unavailable path. Do not invent a runtime
Next API route, Server Action or server image optimizer. Browser File selection is
not a native path; object URLs are temporary and need revocation. Each WebView owns
its own JavaScript state; cross-window changes require an actual synchronization path.
