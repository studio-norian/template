# ESLint

## Project Setup

- ESLint 10 uses the official Next.js Core Web Vitals plugin directly with
  TypeScript, React, React Hooks, import-x and JSX accessibility rules.
- ESLint handles correctness and framework conventions; Prettier handles layout.
   `eslint-config-prettier` disables conflicting rules, but does not run Prettier.
- ESLint ignores generated web/native output and skill reference examples. Agent
  scripts are linted; `ignoreRestSiblings` permits intentional property omission
  through object destructuring in those scripts.
- The local `project/component-privacy` rule rejects direct imports of another
  component's `private/` modules. See [component privacy](../../use-mantine/references/component-structure.md#enforced-private-imports)
  for ownership, supported import forms and resolution limits. Its regression tests
  use the real ESLint configuration in `scripts/tests/validation.test.mjs`.

## Commands (Repository Root)

```sh
npm run lint
npm run lint:fix
npm exec -- eslint app/page.tsx --max-warnings 0
npm exec -- eslint --print-config app/page.tsx
npm exec -- eslint app/page.tsx --debug
```

The first command checks without source writes; the second applies available fixes
across the configured scope. Prefer the explicit-file CLI for focused repairs.
Exit 0 means success, 1 indicates lint errors or the warning limit, and 2 indicates
configuration/internal failure. `--max-warnings 0` makes warnings fail the check.
Next.js 16 removed `next lint`; a successful `next build` does not replace ESLint.

## Diagnosis and Configuration

1. Read the rule ID and its official/plugin documentation. Distinguish parsing,
   configuration, React Hooks, Next.js, and TypeScript diagnostics.
2. Print the effective configuration for the failing file. Flat config merges
   matching entries in order; later rule settings override earlier settings.
3. Keep path-specific changes in `files` blocks. Use `globalIgnores` for generated
   directories; `.gitignore` is not a substitute for ESLint's ignore configuration.
4. Fix the source where possible. For intentional exceptions, use the narrowest
   disable/config override and include a concrete reason. Avoid disabling an entire
   rule family to fix one diagnostic.
5. After automatic fixes, inspect semantics and run lint, formatting, and applicable
   build/type checks. Recommended TypeScript lint rules are not a compiler check
   and do not imply type-aware linting is configured.

## Compatibility and Upgrades

Keep the flat plugin stack compatible with ESLint 10. Verify peer ranges
before switching presets and never force peer resolution.

typescript-eslint uses the TypeScript 6 API. The npm alias setup is explained in
[TypeScript](typescript.md). Keep `@next/eslint-plugin-next` aligned with Next.js.
Test clean installation, lint and the local validation fixtures after upgrades.

## Official Sources

Consulted 2026-11-13; check installed versions when applying newer examples.

- [Flat configuration](https://eslint.org/docs/latest/use/configure/configuration-files)
- [CLI and exit codes](https://eslint.org/docs/latest/use/command-line-interface)
- [Version support](https://eslint.org/version-support/)
- [Next.js ESLint integration](https://nextjs.org/docs/app/api-reference/config/eslint)
- [Prettier compatibility config](https://github.com/prettier/eslint-config-prettier)
- Installed version-matched Next.js guide:
  `node_modules/next/dist/docs/app/api-reference/config/eslint.md`.
