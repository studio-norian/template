# Authentication and Test Data

Sources: [authentication](https://playwright.dev/docs/auth),
[isolation](https://playwright.dev/docs/browser-contexts),
[API testing](https://playwright.dev/docs/api-testing),
[BrowserContext storageState](https://playwright.dev/docs/api/class-browsercontext#browser-context-storage-state).

## Select the account strategy

1. Use fresh contexts for unauthenticated scenarios.
2. For read-only scenarios without conflicting server state, authenticate in a
   setup project, wait for the final redirect/UI that establishes cookies, save
   state and make browser projects depend on that setup.
3. For mutable server state, allocate separate accounts/data per parallel worker
   or test. A shared storageState file isolates browser storage, not server records.
4. For multiple actors, create separate contexts with their respective state.
   Close contexts explicitly when manually created.

Keep state files ignored, such as `playwright/.auth/`; they can impersonate the
test user. Do not attach credentials/tokens or complete state to public reports.
Use the configured test environment, not production data.

## What storageState preserves

It preserves cookies and localStorage; use the supported `indexedDB: true` option
when authentication depends on IndexedDB, including relevant Firebase Auth flows.
SessionStorage is not part of storageState: when genuinely required, save it
explicitly and restore it with an origin-scoped init script before app startup.
Recreate expired state instead of masking authentication failures with retries.

An API login can establish state without UI repetition, but still keep UI login
coverage if login itself is the behavior under test. `context.request` shares the
browser context's cookies; a separately created APIRequestContext is isolated.
UI mode may not run setup projects automatically; enable/run the setup project
when refreshing auth state there.

## Persistence and recovery tests

- Create through UI when testing the create flow; use controlled seeding for
  unrelated prerequisites. Assert persisted results after reload/new navigation.
- Do not accidentally reseed on every reload using an unconditional addInitScript;
  that can conceal broken persistence. Scope any corruption injection to the
  intended origin and scenario and assert the recovery message/action.
- LocalStorage contexts are per-test. Browser contexts do not isolate filesystem,
  API or emulator data: use unique IDs and clean up only records created by the test.
- Register cleanup as resources are acquired; verify required cleanup succeeds.
  Preserve the original failure as well as teardown errors.

This repository's default suite is local-data-only and disables Firebase. Real
Firebase authorization uses its emulator suite; add authenticated browser projects
only when their environment and reset strategy are deliberately configured.
