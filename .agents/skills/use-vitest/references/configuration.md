# Configuration and Diagnostics

Official sources: [environments](https://vitest.dev/guide/environment.html),
[coverage](https://vitest.dev/guide/coverage.html), and the installed Next.js guide
`node_modules/next/dist/docs/01-app/02-guides/testing/vitest.md` (project-root path).

## Respect the existing configuration

Use [project setup](../../../docs/unit-testing.md) and
[commands](../../../docs/commands.md) instead of copying a fresh Vite application.
Next.js remains the app bundler; the React/Vite transform is for tests. Keep aliases
consistent with TypeScript and the ESLint private-boundary resolver.

Vitest defaults to Node, but this repository explicitly uses jsdom and DOM setup.
A per-file Node environment override still needs compatible setup; create a deliberate
separate project/setup when adding Node-only suites. Browser Mode is a distinct execution
mode, not another jsdom environment, and is not installed/configured by this skill.

Read the installed Next.js guide before changing framework integration. Synchronous
React components can be tested here; async Server Components and actual routing/runtime
integration need suitable separate evidence. Mock navigation only for the component's
interaction contract; do not claim it verifies the Next.js router itself.

## Troubleshooting sequence

1. Reproduce using the actual repository command. Confirm it found the expected tests.
2. Inspect the first assertion, accessible DOM and full diagnostic. Distinguish wrong
   expectations, source regressions, fixture errors and runner configuration problems.
3. For missing matchers, check setup-file loading and jest-dom's Vitest entry point.
   For providers, use/extend the local wrapper rather than mocking the component library.
4. For aliases/JSX/CSS, check the React transform and resolver. Inline external dependency
   chains only when the installed Vitest environment guidance and error require it;
   avoid broad dependency-transform exceptions.
5. For timers/act warnings/flakiness, use the isolation guide. Add missing awaits,
   dispose listeners, reset state and control clocks before changing timeout limits.
6. Run the relevant suite and required lint/type checks after the fix. Vitest executes
   transformed TypeScript; a passing test run does not replace `typecheck`.

## Coverage and upgrades

Coverage is optional and currently unconfigured. If requested, choose a supported
provider and compatible package version deliberately; do not trigger an unreviewed
automatic install. Define source inclusion so untouched files are represented, and
exclude generated code/fixtures with a reason. Coverage percentages measure execution,
not assertion quality; meaningful branches and failure paths matter more than a quota.
Do not add blanket ignore hints or update snapshots to conceal missing behavior.

Before upgrades, compare installed packages, Node engines, React peers and the official
Vitest migration guide for the destination version. Keep manifest/lockfile, test setup,
command inventory and validators aligned. Verify representative pure/React/mock tests;
do not infer compatibility from installation success alone.
