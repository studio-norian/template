# Unit and Component Testing

Vitest runs application unit/component tests with React Testing Library, user-event,
jest-dom matchers and jsdom. Playwright separately tests the production static export
in Chromium, Firefox and WebKit.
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
   scroll/font-event shims. It does not suppress console diagnostics.
- `testing/render.tsx` supplies the real theme in Mantine's test mode. Import its
  `render` for Mantine components; use Testing Library's `screen` and `userEvent.setup()`
  for semantic queries and awaited interactions. `TestProvider` can also wrap `renderHook`.
- The shared wrapper does not provide Query/i18n instances or reset Zustand stores.
  `testing/i18n.ts` creates an isolated translation instance for interactive tests.
  Clearing localStorage does not reset Zustand's in-memory state. Native adapters
  are not mocked globally, and the unit-test command does not start Tauri.
- The default suite intentionally uses jsdom for both logic and component tests.
  There is no separate Node-only Vitest project or setup.

## Coverage and boundaries

- Items: schema validation, CRUD/search UI, persisted reload, corrupt data, write
  rollback/retry, failed deletion, draft preservation and pending-save controls.
- Preferences: language/sidebar persistence, reset, invalid saved data, theme remount
  and language synchronization with the document.
- Accessibility interactions: input labels/errors, invalid-field focus, keyboard
  submission/language selection/sidebar toggle, and Escape dismissal of deletion.
- Platform adapters: web/native URL routing, unsafe URL rejection, server guard,
  plugin errors and logging fallback. Native plugins are mocked, not executed.
- Firebase: config, initialization and session/cache lifecycle; real emulator
  authorization tests run separately (see [Firebase](firebase.md)).
- ErrorState: recovery action.

Real native IPC/device coverage remains limited; see [platform verification](platform-compatibility.md#current-verification-status).
Component tests are not E2E; browser tests below additionally cover navigation and modal focus.
Node's existing tooling regression suite remains separate under `scripts/tests/`.

The setup restores spies and clears mock call history; it does not reset application
singletons, restore fake timers or unstub test-specific globals automatically.

jsdom does not prove real layout, responsive rendering, native plugins, platform storage
or WebView behavior. Async Server Components are outside this setup's scope.
No coverage threshold or native test runner is configured.

Sources: installed Next.js guide `node_modules/next/dist/docs/01-app/02-guides/testing/vitest.md`,
[Vitest](https://vitest.dev/guide/), and
[Mantine test setup](../skills/use-mantine/references/upstream/guides-vitest.md).

## Browser E2E

For Playwright authoring, configuration, debugging and official reference routing,
load [use-playwright](../skills/use-playwright/SKILL.md).

For the local gate install Chromium once with `npx playwright install chromium`,
then run `npm run test:e2e:critical` (also included in `npm run check:all`). For an
explicit cross-browser run, install all engines with `npm run test:e2e:install`
and run `npm run test:e2e`. Playwright builds fresh
static files and owns a localhost preview server on port 4183; it refuses an existing
server to avoid testing stale output. Firebase is disabled for this local-data suite.

Follow the [critical E2E budget](../rules/verification.md#critical-e2e-budget): one
essential journey per view, not a case per control, cosmetic change or input variant.
`testing/e2e/app.spec.ts` owns four journeys:

| View | Critical regression detected |
| --- | --- |
| Home | App boot or mobile navigation prevents reaching essential routes. |
| Items | Corrupt storage blocks CRUD, edits disappear, or cancel/delete loses data; create/edit/delete must persist across reload. |
| Settings | Preferences cannot recover, persist or reset, leaving the app in an unusable configuration. |
| Not found | An invalid route traps the user instead of returning to a usable Home. |

Dialogs/recovery states are steps in their owning view's journey. The suite no longer
contains separate contrast/reflow scenarios; use targeted accessibility/UI inspection
for those concerns, reserving E2E for accessibility failures that block a critical flow.
Each case has a fresh browser context; `.only` is forbidden and no retries hide failures.
Failures retain a trace and screenshot; use `npm run test:e2e:report` to inspect them.

The manual **Browser E2E** workflow runs all three engines and uploads reports for
seven days. Automatic receipt-aware CI uses `check:ci` without E2E/export to conserve
hosted compute; the local hook includes the four Chromium journeys. Browser
engines and a small viewport do not verify Tauri IPC or physical mobile devices.

Historical verification (2026-11-24, macOS ARM64, before suite consolidation): all 33 Chromium/Firefox/WebKit cases
passed, including secondary-text contrast in both themes and reflow at 320px/200%
text. Lighthouse reached 100 accessibility/best-practices/SEO on all three routes
in both themes, including the active Items form. This is not a full WCAG or screen-reader audit.
Firefox uses an isolated CoreFoundation home under the ignored dependency cache;
macOS-created home metadata is retained, while browser profiles remain disposable.
Hosted execution is unverified.
