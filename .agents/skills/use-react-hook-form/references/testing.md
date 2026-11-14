# Testing and Troubleshooting

Sources: [testing](https://react-hook-form.com/advanced-usage/testing),
[FAQ](https://react-hook-form.com/faqs).

Follow project verification rules and use existing tooling. This starter has no
frontend test runner; installing one is a dependency/configuration decision. Don't
add implementation-mirroring tests for a small reversible presentation change.

## Meaningful form tests

Use realistic user interactions with accessible role/name queries. Await user-event
actions and asynchronous validation/submission with findBy/waitFor. Test the actual
payload and visible feedback rather than private control properties or exact render
counts. Resolver tests can validate pure input/output/error behavior without React.

For a behavioral change, select relevant scenarios:

- Invalid submit displays useful messages and focuses/reveals the correct field.
- Valid submit sends transformed values once and shows pending until completion.
- Request rejection/field errors allow retry and don't claim success.
- Controlled widgets forward blur/change/ref and reset correctly.
- Refetch/record switching/save-in-flight edits follow the chosen retention policy.
- Arrays preserve correct values on reorder/remove and validate offscreen rows.
- Subscriptions/timers stop on unmount; autosaves don't race newer data.

RHF can perform async initial validation even when application code looks synchronous.
For act warnings, wait for the UI update; don't automatically wrap every render in
act or add arbitrary sleeps. Use runner-compatible fake timers/user-event setup for
debounce tests, then restore timers. Test React Native with native tools, not browser
window shims. Browser tests do not prove Tauri persistence.

## Diagnosis table

| Symptom | Inspect first |
| --- | --- |
| useFormContext null / private-property error | Missing provider/control, separate form instance, duplicate package copies across a component library. |
| Keystrokes ignored | Controlled value without correct onChange, overwritten register handler, remounting keys/component definitions. |
| No onValid callback | Visible errors, native validation, wrong handler invocation, wrong button type. |
| Field omitted | Disabled/unregistered state, schema stripping, incorrect name/control. |
| Dirty forever | Undefined vs empty defaults, changed baseline, rich values, edits made during save. |
| Reset restores empty values | Data loaded through setValue rather than reset/values baseline. |
| UI stale | Proxy property not read during render, snapshot API in JSX, wrong subscription scope/order, Compiler. |
| Rules ignored | Resolver owns validation, missing change/blur wiring, unmounted input. |
| Endless updates | Unstable errors object, broad reset effects, watch result dependency, circular subscription writes. |
| Array rows swap values | Index key, generated/domain ID confusion, unregister on reorder. |
| Async submit ends instantly | Request not awaited/returned, separate action pending state. |
| Import/type error | API minor version, helper package split, resolver/schema exports, Input vs Output generics. |

Reproduce the narrow failure, inspect the matching source/types, and verify the
changed behavior. Report compilation, browser interaction, tests and native execution
separately rather than equating a successful type-check with a working form.
