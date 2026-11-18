# Unit and Component Testing

Vitest runs application unit/component tests with React Testing Library, user-event,
jest-dom matchers and jsdom. E2E tooling is not installed or configured.
Use the [command inventory](commands.md) for `test:unit` and `test:unit:watch`.
The one-shot suite runs in `check:all` and therefore in the existing commit gate/CI.
For test-writing and diagnosis workflows, load
[use-vitest](../skills/use-vitest/SKILL.md); its references link to official sources.

## Placement and execution

- Put `*.test.ts`, `*.test.tsx`, `*.spec.ts` or `*.spec.tsx` in a `testing/`
  directory beneath `app`, `components`, `features`, `lib`, `providers` or `stores`.
  Nested component testing directories are included. Existing single-file components
  may share their nearest `testing/` directory; new packages follow the
  [component convention](../skills/use-mantine/references/component-structure.md).
- `vitest.config.mts` owns discovery, the `@/` root alias, React transform and jsdom.
  Import `describe`, `it`, `expect` and `vi` explicitly from `vitest`.
- `testing/setup.ts` loads jest-dom assertions, cleans up rendered trees and browser
  storage after each test, and supplies deterministic matchMedia/ResizeObserver/
  scroll shims. It does not suppress console diagnostics.
- `testing/render.tsx` supplies the real theme in Mantine's test mode. Import its
  `render` for Mantine components; use Testing Library's `screen` and `userEvent.setup()`
  for semantic queries and awaited interactions. `TestProvider` can also wrap `renderHook`.
- The shared wrapper does not provide Query/i18n instances or reset Zustand stores.
  Clearing localStorage does not reset Zustand's in-memory state. Native adapters
  are not mocked globally, and the unit-test command does not start Tauri.
- The default suite intentionally uses jsdom for both logic and component tests.
  There is no separate Node-only Vitest project or setup.

## Initial coverage and boundaries

Initial tests cover Items input normalization, invalid limits/persisted identity, and
ErrorState recovery behavior. They demonstrate the setup, not complete app coverage.
Node's existing tooling regression suite remains separate under `scripts/tests/`.

The setup restores spies and clears mock call history; it does not reset application
singletons, restore fake timers or unstub test-specific globals automatically.

jsdom does not prove real layout, responsive rendering, native plugins, platform storage
or WebView behavior. Async Server Components are outside this setup's scope.
No coverage threshold or native test runner is configured.

Sources: installed Next.js guide `node_modules/next/dist/docs/01-app/02-guides/testing/vitest.md`,
[Vitest](https://vitest.dev/guide/), and
[Mantine test setup](../skills/use-mantine/references/upstream/guides-vitest.md).
