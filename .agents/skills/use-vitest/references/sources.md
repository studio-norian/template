# Official Sources and Maintenance

Reviewed 2026-11-18. Vitest's official site identified version 5.1.1, matching the
installed version at authoring. Testing Library documentation is rolling; installed
package exports/types remain the authority for exact API availability.

These references are original operational summaries, not vendored copies of upstream
pages. Project-specific choices are labeled and linked to their authoritative guide.

| Official source | Used for |
| --- | --- |
| [Vitest mocking](https://vitest.dev/guide/mocking.html) | Mock boundaries, hoisting, module limitations, time, global and environment cleanup. |
| [Vitest environments](https://vitest.dev/guide/environment.html) | jsdom/Node distinctions, per-file environments, CSS transformation and Browser Mode separation. |
| [Vitest coverage](https://vitest.dev/guide/coverage.html) | Optional providers, inclusion of untested files and coverage limitations. |
| [React Testing Library API](https://testing-library.com/docs/react-testing-library/api/) | Rendering, wrappers, cleanup, act, renderHook, rerender and unmount. |
| [Testing Library queries](https://testing-library.com/docs/queries/about/) | Accessible selection priorities, get/query/find and within/screen. |
| [Testing Library async methods](https://testing-library.com/docs/dom-testing-library/api-async/) | Awaiting results, retrying assertions and disappearance preconditions. |
| [user-event options](https://testing-library.com/docs/user-event/options/) | Timer advancement and why delay-null workarounds are inappropriate. |

Also consulted the installed, version-matched Next.js Vitest guide at
`node_modules/next/dist/docs/01-app/02-guides/testing/vitest.md`. Existing Mantine
guidance is available through the attributed [official snapshot](../../use-mantine/references/upstream/guides-vitest.md).

For API details beyond these summaries, navigate the official
[Vitest API](https://vitest.dev/api/vi.html) and
[migration guide](https://vitest.dev/guide/migration/). Resolve version conflicts in
favor of installed signatures and matching release documentation, not newer examples.

When updating: inspect manifest/config first, revisit only affected official pages,
revise the relevant task reference and this review note, then validate links/resources.
Exercise runnable examples when adding or changing them. Documentation checks alone
do not prove runtime API behavior or that a future dependency version is compatible.
