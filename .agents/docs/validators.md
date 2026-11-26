# Project Validators and Hook Placement

Read when adding a validator, changing a project contract or diagnosing a blocked
commit. [Commands](commands.md) owns invocations and side effects; [core rules](../rules/core.md)
owns commit authorization and zero-warning policy.

## Placement

`scripts/validation/checks.json` defines the aggregate check order. The shared runner
executes every selected step, streams diagnostics and returns failure if any step
fails or emits a recognized warning. `scripts/validation/warnings.mjs` owns the
warning-line contract shared with factory capture evidence, including nonzero
numeric summaries such as `3 warnings generated` and `Warnings: 2`. Pre-commit uses
`check:all` including critical E2E; validation CI uses `check:ci`, omitting only E2E.

| Stage | Checks | Reason |
| --- | --- | --- |
| Shared local / validation CI | Agent resources, reference integrity, commands, i18n, architecture, Tauri configuration, validation policy, tracked files, validator/factory/model regressions, unit/component tests, formatting, lint, types and Rust checks. | Shared non-E2E checks; no app export in CI. |
| Local gate only | One critical Chromium journey per view, against a fresh static export. | Catch app-breaking browser regressions before creating a receipt, without automatic hosted browser cost. |
| Commit-msg | Conventional Commit subject without scope. | The final message exists at this stage. Invalid messages block completion even if pre-commit passed. |
| Explicit build/matrix tasks | Native packages, multi-browser matrix and platform runtime tests. | Require the appropriate artifacts, SDKs and target runtime. |

Install all versioned hooks with the documented installer. Normal Git clients must
honor the installed hooks; these local checks are not a tamper-proof enforcement
boundary. Receipt trust and the local E2E exception follow [ADR-0002](../adr/0002-critical-e2e-local-gate.md).

## Contracts and boundaries

- **Commands:** every npm script needs exactly one inventory row. Removed commands,
  missing npm-script references and false `Alias of`/`Equivalent to` descriptions fail.
  The validator does not attempt to judge the prose's semantic accuracy.
- **Localization:** read literal `supportedLanguages` and `defaultLanguage` from
  `lib/i18n/index.ts`; require matching JSON namespaces and string/object key trees.
  Empty messages and mismatched interpolation variables/escaping fail. Formatter
  options may differ between locales. This starter currently uses ordinary messages;
  adding locale-specific plural families, arrays or a different message syntax requires
  extending the contract and fixtures first. Dynamic translation-key usage and actual
  language rendering need application tests.
- **Architecture:** use the installed TypeScript AST, not text matching of comments.
  Require the current literal static-export/image configuration, prohibit Server
  Actions and request middleware, require explicit static GET routes, and check Node
  imports reachable from client modules. Native imports belong in `lib/platform/`.
  The graph covers local literal imports/re-exports/dynamic imports using relative
  paths or `@/`; it does not analyze dependencies, computed imports or prove runtime
  hydration safety. Only supported literal configuration shapes are accepted.
- **Tauri:** compare application versions, base identifiers, Android debug suffix and
  SDK minimum, Apple source/generated identity/version/OS minimum, icon paths and
  capability references. Android versions are supplied by Tauri's generated properties.
  Core Rust/JS Tauri must both use major 2; their minor versions need not match.
  Extraction targets the committed TOML/Gradle/YAML/plist/Xcode shapes, not arbitrary
  executable configuration. Dynamic windows/custom permission namespaces require a
  deliberate validator update. No installed app, signing or platform support is proven.
- **Component privacy (ESLint):** `project/component-privacy` blocks direct imports
  of project `private/` modules from outside their owning directory. It covers relative
  paths and `@/*`, static/type imports, re-exports, literal dynamic imports and require
  calls. Internal tests/stories may access their own component's private modules.
  See [component structure](../skills/use-mantine/references/component-structure.md#enforced-private-imports)
  for resolution limits and the public barrel contract. Regression cases run in
  `test:validation`; enforcement runs in `lint` and the existing aggregate gate.
- **Validation policy:** require the mandatory profile, approved leaf commands, npm
  aliases and implicit pre/post lifecycle checks, strict ESLint/Clippy flags, propagating
  hook failures, explicit non-E2E CI invocation and manual-only native build/browser workflows.
  Critical E2E is mandatory locally even under `CI=true`; its declared export is the
  only build exception and unrelated build lifecycle hooks remain forbidden. New gate
  commands require an explicit policy update. This catches configuration drift; it is
  not an arbitrary JavaScript/shell security analyzer. Behavioral fixtures separately
  exercise the actual runner and hooks. The TypeScript AST check of `playwright.config.ts`
  requires the literal suite directory, no focused tests/retries, a fresh export/server,
  disabled Firebase and all three named projects. Unsupported top-level/project selection
  overrides, spreads and duplicate properties fail rather than silently narrowing coverage.
  This does not prove one meaningful journey per view, detect every test-body skip or
  authenticate browser identity; those still require source review and actual run output.
- **Tracked files:** inspect Git's current index, including staged additions. Prohibit
  known dependency/cache/export/package/native-generated paths and `.factory/` runtime
  worktrees while allowing native
  project sources, icons and Gradle wrappers. It neither stages nor deletes files.
- **Commit messages:** accept `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`,
  `build`, `ci`, `chore` and `revert`, optionally followed by `!`. Scopes and default
  merge/revert subjects fail; write a compliant subject. Bodies and validation trailers
  are preserved. Git's default `#` comment/scissors convention is supported.
- **Markdown:** validate authored local Markdown heading fragments, duplicate heading
  suffixes and explicit HTML IDs, plus root resource indexes. Indexed resources must
  have one routing row and a nonempty, non-placeholder read condition. Remote URLs are not
  fetched. Mantine upstream/UI snapshots retain source-specific anchors and hashes;
  their fragment syntax is excluded from local heading validation. Integrity is checked
  separately without rewriting the snapshots.

## Agent context automation

Root `AGENTS.md` indexes rules, skills, current-state docs and ADRs with read conditions.
Skill definitions route to topic references; the core rules define selective loading
and scoped autonomous execution. A harness can load advertised skills, or an agent
can read their indexed definitions directly. No custom context-selection service is
configured: choosing relevant resources remains the agent's responsibility.

`check:agents` validates resource structure, links and index coverage. It is included
in the local commit gate and receipt-aware CI. These checks do not establish semantic
accuracy of every document, optimal context selection or adherence by every agent.

## Verification and maintenance

`test:validation` uses Node's built-in test runner with isolated filesystem/Git
fixtures. It exercises valid and invalid contracts, exit-zero warnings on either
stream, missing tools, staged/working-tree changes and one-use tree-bound receipts.
Fixture Git processes clear inherited `GIT_*` variables so a real pre-commit run
cannot redirect fixture operations into the developer's index. No commits are created.

These are tooling regression tests. Application unit/component tests use the separate
[Vitest suite](unit-testing.md), also in `check:all`; four critical Chromium E2E
journeys run last in that local gate, after the static/unit/native checks.
The separate `test:factory` suite exercises the [development factory](development-factory.md)
with isolated Git repositories, synthetic commits/worktrees, stale evidence and lock races.
It also runs in the complete gate, without touching the project's refs or any remote.
Add a failure fixture when extending a validator,
document its scope, register commands and keep the aggregate policy synchronized.
