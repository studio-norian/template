# Mocks and Isolation

Official sources: [Vitest mocks](https://vitest.dev/guide/mocking.html),
[React cleanup/act](https://testing-library.com/docs/react-testing-library/api/),
and [user-event timer options](https://testing-library.com/docs/user-event/options/).

## Select a boundary

Keep deterministic domain logic real. Mock external/native adapters, nondeterministic
time or unavailable I/O when the test is about the caller's contract. Return realistic
success and failure shapes; a mocked bridge does not verify IPC or OS behavior.
Do not mock the function under test or all its children until only wiring remains.

- `vi.fn` records calls and can implement an injected dependency.
- `vi.spyOn` observes/replaces a property; restore it after its scope.
- `vi.mock` replaces module access and is hoisted before imports. Its factory cannot
  depend on ordinary top-level initialization order. Use `vi.hoisted` only when needed
  and verify its contract in the installed API before introducing complex factories.
- Mocking one export does not replace a same-module lexical call from another export.
  Test through the real behavior or introduce an actual dependency boundary when justified.
- A setup-file import may load a module before a test tries to mock it. Keep setup
  narrow; do not load every application provider/store globally.

## Cleanup is not one operation

| Operation | Responsibility |
| --- | --- |
| Clear mocks | Remove call history; not a reset of every implementation/state owner. |
| Reset mocks | Reset history and mock implementation according to the installed mock API; reconfigure needed behavior. |
| Restore spies | Reinstate spied properties; not a reset of module mocks or application stores. |
| Unstub globals/env | Undo `vi.stubGlobal`/`vi.stubEnv` with their matching cleanup APIs. |
| Restore real timers | Undo fake clocks and mocked system time. |
| DOM cleanup | Unmount rendered trees; not proof all external subscriptions were disposed. |

Inspect the actual config before relying on automation. This starter enables
`clearMocks` and `restoreMocks`; the shared setup also clears DOM/storage. It does
not automatically reset Zustand, Query caches, translations, stubbed globals/env or
fake timers. Use fresh local mocks when possible and restore changed globals in cleanup.

## Timers and async dependencies

Prefer real timers for normal interactions. Use fake timers for debounce, timeout
or clock-dependent contracts; set deterministic time rather than relying on today.
With fake timers, create the user instance using
`userEvent.setup({ advanceTimers: vi.advanceTimersByTime })`. Do not use `delay: null`
as a workaround for hung tests. If timed callbacks await promises, use the appropriate
async timer advancement API from the installed Vitest version and await it.

Advance only the period needed by the scenario. Unmount/cancel owned work, settle
relevant pending timers and restore real timers in teardown, including failure paths.
Do not blindly drain endless intervals or use retries to hide a race. Use controlled
promises for pending/rejection/out-of-order scenarios instead of network requests.

## State owners and parallelism

- Zustand: fresh store instances where supported, otherwise explicit initial-state
  restoration and persistence cleanup. Clearing storage alone leaves live state intact.
- Query: a new client per isolated test/wrapper, explicit retry behavior for error
  tests, and cache/subscription cleanup; do not share a singleton across independent cases.
- i18next: explicit language/resources and isolated instances when changing language.
  Ensure async initialization finishes before querying translated accessible names.
- Native adapters: restore spies/fakes; test native integration separately on the runtime.

Read the respective library skill before changing provider/store ownership. Avoid
concurrent tests sharing DOM, stores, timers or mutable mocks. A test passing alone
but failing with neighbors is a signal to investigate isolation, not disable it globally.
