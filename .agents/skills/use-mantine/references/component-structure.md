# Component Structure for This Starter

Read when creating, extracting or reorganizing a React component in this project.
This is a project convention, not a Mantine requirement. Use it for new component
packages; migrate existing single-file components only when the task needs it.

## Choose the owner and minimum structure

Place reusable, domain-independent UI under `components/shared/`, shell UI under
`components/layout/`, and feature-owned UI under `features/<feature>/components/`.
Keep filenames/directories kebab-case, matching existing source; use PascalCase
component names and camelCase functions, with `use` prefixes for React hooks.

The following is the full layout for a component named `ItemPicker`. Only the
entry point, main component and two documentation files are baseline files for a
new component package. Add other files/directories when they have real content.

```text
item-picker/
  index.ts
  README.md
  AGENTS.md
  item-picker.tsx
  item-picker.style.module.css
  item-picker.style.ts
  item-picker.constants.ts
  item-picker.types.ts
  storybook/
    item-picker.stories.tsx
  testing/
    item-picker.test.tsx
  subcomponents/
    item-picker-option.tsx
  public/
    hooks/
      use-item-picker.ts
    helpers/
      format-value.ts
  private/
    hooks/
      use-internal-state.ts
    helpers/
      normalize-options.ts
```

Do not scaffold empty directories, placeholder tests or unused exports. Small
private subcomponents do not need their own package or duplicated documentation.

## File contracts

- **`index.ts`: public API.** Use explicit named exports and `export type` for
  public types. Export the main component and only deliberately supported hooks,
  helpers or constants. Do not use `export *` or re-export stories/tests. Consumers
  import this entry point; internal files import each other directly, never their
  own barrel, to avoid cycles. Never re-export private hooks/helpers as public API.
  TypeScript does not make folders private; the ESLint rule described below enforces
  direct private-module access across directory boundaries.
- **`item-picker.tsx`: composition.** Define one primary named component,
  `ItemPicker`, with its props contract. Keep rendering and short event callbacks
  readable; extract substantial reusable logic rather than enforcing literally one
  function per file. Do not define child components inside the render function.
  Props, callbacks and optionally a deliberate ref handle are the component's API;
  function components do not expose arbitrary instance methods.
- **`item-picker.style.module.css` / `item-picker.style.ts`: owned styles.**
  Follow the project [design-system rule](../../../rules/design-system.md):
  component-specific style values live in imported `*.style.ts` or
  `*.style.module.css` modules, never inline in JSX. Centralize static custom
  rules in the style module using Mantine tokens/selectors/state attributes and
  export JS style/class maps needed by the component. Mantine token props stay
  with composition; do not move global theme defaults into a component. See
  [styling contracts](styling.md).
- **`item-picker.constants.ts`: stable component configuration.** Put meaningful
  shared defaults, limits and identifiers here. Do not extract every literal or
  local `const`; derived values and state belong with their logic. User-facing copy
  belongs in i18next, design tokens in the theme, and domain constants in the feature.
  Keep imports acyclic: constants must not import the component.
- **`item-picker.types.ts`: optional shared contracts.** Extract when several files
  share types or the contract becomes substantial; otherwise keep props beside the
  component. Do not duplicate types inferred from an existing schema or data owner.
- **`subcomponents/`: private presentation.** Start with one named component per
  file. Small, tightly coupled parts use the parent's styles/constants. Once a part
  has substantial independent behavior or reuse, give it its own cohesive package
  and styles/constants rather than growing a root catch-all. Export it publicly only
  if a supported compound-component API requires that.
- **`public/` and `private/`: visibility.** Put supported consumer hooks/helpers in
  `public/` and implementation-only hooks/helpers in `private/`. Export the public
  API explicitly through the root `index.ts`; consumers use that entry point.
  Public implementations may depend on private logic inside their own component.
- **`public/hooks/`, `private/hooks/`: React lifecycle/state logic.** One named hook
  per file. They obey the Rules of Hooks. Do not put ordinary functions here
  merely because consumers need them, or extract every event callback into a hook.
- **`public/helpers/`, `private/helpers/`: non-React calculations and transformations.** One cohesive named
  helper per file, with small internal implementation details allowed. Prefer pure
  functions and explicit inputs. Helpers are private by default; a deliberately
  public utility lives in `public/helpers/` and is exported through `index.ts`.
- **`storybook/`: component-specific stories and fixtures.** Cover meaningful
  states and interactions when Storybook is adopted. Shared providers/decorators and
  Storybook configuration belong to the project's shared setup, not every component.
- **`testing/`: component-specific tests and fixtures.** Include helper/hook tests
  here when useful. Test observable contracts, keyboard/focus and failure behavior;
  avoid tests that only mirror implementation. Cross-feature/platform E2E journeys
  and shared test infrastructure belong to the shared suite under `testing/e2e/`.

Vitest unit/component tests are configured with recursive `testing/` discovery;
follow the [test guide](../../../state/quality.md) for helpers and isolation.
Storybook remains deferred and requires the project's tooling decision process.
Browser E2E is configured; follow the
[critical per-view budget](../../../rules/verification.md#critical-e2e-budget).
Existing Node tooling tests remain under `scripts/tests/`.

## Enforced private imports

`project/component-privacy` in `eslint.config.mjs` rejects references to a `private/`
directory from outside its parent directory, including component names with a common
prefix. The rule runs with `npm run lint`, hence also in the configured commit gate.
Internal component files, colocated tests, stories and public implementations may
import their own private modules. Nested component private directories have their
own ownership boundary; the parent component is an external consumer of that child.

The local rule in `scripts/eslint/component-privacy.mjs` checks static imports,
re-exports, literal dynamic imports/require calls, TypeScript import types and import
equals declarations. It resolves normalized relative paths and the current `@/*`
root alias for linted JS/TS files. This applies to any project `private/` directory.
Computed module paths, other aliases, symlinks and indirect public re-exports are
not resolved; do not use them to circumvent the boundary. Extend the rule/tests when
adding aliases. Public-only barrel exports remain a code-review contract; the rule
does not perform transitive data-flow analysis or require all public imports to use
the barrel. Subcomponents outside `private/` are internal by convention only.

## Human and agent documentation

The user requested colocated `README.md` and `AGENTS.md` for component packages.
Write both in English, following [documentation rules](../../../rules/documentation.md).

**README.md:** explain the purpose, a minimal public import/usage example, important
props/events, visible states and prerequisites. Keep it short and useful to a human
consumer; link to agent details instead of duplicating implementation notes.

**AGENTS.md:** scope instructions to this component directory. Include a file map
with responsibilities, public vs internal contracts, state/data ownership, relevant
providers/adapters, lifecycle and accessibility invariants, and meaningful change
verification. Link to authoritative schemas, translations, stores and project guides.
Record non-obvious reasoning needed to change the component safely; do not repeat the
whole stack, ancestor rules, source code or exhaustive API tables that will go stale.
Update both documents when their contracts change.

## Construction workflow and review

1. Read applicable ancestor/component instructions and nearby implementations.
   Define purpose, props/events, data owner and acceptance states before splitting files.
2. Choose the owning directory and public exports. Keep client hooks behind appropriate
   client boundaries; do not mix server-only utilities into a client barrel. Follow
   the Next.js skill when changing rendering boundaries.
3. Create the minimal package and documentation. Add styles, constants, hooks, helpers
   and subcomponents only for actual responsibilities. Keep runtime/native operations
   in the existing adapters and apply [application state](../../../state/app.md).
4. Trace a consumer import through `index.ts` to rendering and callbacks. Check for
   deep imports, cycles, duplicated state, stale docs and unnecessarily split logic.
5. Follow [verification](../../../rules/verification.md) and the maintained
   [command inventory](../../../commands.md). Exercise relevant interaction and
   failure paths using configured tools; report unconfigured suites honestly.

For example, an `ItemPicker` with private selection state can use
`private/hooks/use-internal-state.ts` without exporting it. A consumer needing only `value`/`onChange`
does not need access to that hook. A simple presentational label may need none of
the optional folders. A Rust-only change does not use this component convention.
