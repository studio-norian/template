# Testing and Troubleshooting

Source: [Testing](https://zustand.docs.pmnd.rs/learn/guides/testing).

Follow project verification rules and existing tooling. This starter has no test
runner configured; don't install one merely to validate documentation or a cosmetic
change. Choose behavioral checks that exercise a real invariant or regression.

## Store and UI checks

For pure store logic, instantiate a vanilla factory per test and assert transitions
through its public actions/getState. Subscribe where notification order/cleanup is
the behavior under test. Verify immutable updates retain siblings and reset preserves
actions; avoid tests that simply restate the initial object literal.

For React UI, use compatible Testing Library/user-event APIs and accessible queries.
Await async interactions and use the appropriate act integration for external store
updates/reset. Modern React/testing tools determine act imports; don't blindly copy
historical react-dom/test-utils imports. Test displayed behavior and scoped independence,
not brittle render counts affected by Strict Mode.

The official Jest/Vitest examples wrap create and createStore, capture getInitialState,
and reset after each test. If adapting them, preserve both curried/uncurried signatures
and actual module exports. Jest/ESM/CommonJS behavior depends on project configuration;
Vitest mock paths depend on its configured root. Fresh factory instances can avoid
global mocking entirely when architecture permits.

## Async and persistence matrix

- Success/failure/retry and out-of-order completion; stale work after reset/disposal.
- Memory-only state versus stored contents; clearStorage versus reset.
- Empty/existing/malformed/versioned data and nested merge preserving defaults/actions.
- Delayed hydration/readiness and failure UI; unavailable or failing storage.
- Reload and cross-window synchronization if the task includes them.
- Provider isolation, navigation lifetime and first client/server snapshot parity.

Use deterministic storage fakes for logic tests, separating serialized StateStorage
from envelope PersistStorage. Mock the real network/native boundary rather than store
logic when testing integration. MSW is one optional network tool from the guide;
adopt it only if appropriate. Browser tests don't establish native disk durability.

## Diagnosis table

| Symptom | Inspect first |
| --- | --- |
| UI doesn't update | Mutation/same nested reference, getState in render, wrong instance, equality ignoring a field. |
| Maximum update depth / snapshot cache warning | Fresh selector object/array/function, unstable fallback, store recreated in render. |
| Fields/actions disappear | replace:true, combine subset replacement, shallow nested/persist merge. |
| Unexpected repeated updates | Whole-store selector, new partial object, feedback subscription, duplicated effect listeners. |
| Store resets on rerender | Unstable factory/provider/store registry. |
| Records share data | Singleton/request scope, reused tab key, wrong provider or persistence key. |
| Saved values appear late | Async hydration; hasHydrated read without subscription. |
| Spinner never ends | Hydration failure without error handling/onFinish event. |
| Disk contents aren't updated | Missing/unavailable adapter, creation no longer writes, discarded async write errors. |
| Migration didn't validate payload | migrate runs on version mismatch, not every read. |
| Type errors after middleware | Curried create, mutator tuples/order, erased augmented API. |
| Missing DevTools panel/API | Extension/connector absent or disabled, connection selected incorrectly. |

Report compilation, behavioral interaction, automated tests and native checks separately.
