# TypeScript Checks

## Project Setup and Compatibility

`npm run typecheck` runs the explicitly addressed native `tsc --noEmit` using
`tsconfig.json`. Next.js handles
application output. The configuration includes generated Next.js types, so run
`npm run build` before the type-check on a fresh checkout.

This repository follows Microsoft's official side-by-side arrangement:

- `@typescript/native` is an npm alias for `typescript@7.0.2`, exposing `tsc`.
- `typescript` is an alias for `@typescript/typescript6@6.0.2`, providing the
  JavaScript compiler API version 6.0.3 through its dependency on `@typescript/old`.
  The alias-package version differs from the compiler API version.
  Although Microsoft's guide describes `tsc6`, the
  installed 6.0.2 package still declares a `tsc` binary. The npm type-check script
  explicitly addresses the native executable to avoid bin-link ambiguity.

typescript-eslint 8.72.2 needs the 6.x API and rejects TypeScript 7.0. Framework
integrations importing `typescript` also see API version 6. Do not assume that
all checks use version 7 merely because the standalone CLI does. Avoid replacing
the alias with native TypeScript until consuming tools support its API.

## Commands (Repository Root)

```sh
node node_modules/@typescript/native/bin/tsc --version
node -p "require('typescript').version"
npm run build
npm run typecheck
```

Type-checking preserves source and emits no JavaScript, but incremental checking
can write `.tsbuildinfo`. Exit 0 means no reported type errors; nonzero needs
inspection. It does not validate external data at runtime or replace tests.

## Diagnosis

1. Read the first relevant diagnostic, follow its source/import chain, and inspect
   the actual types rather than introducing casts or blanket `any`.
2. For missing Next.js generated types, run the build/type generation workflow;
   do not hand-edit `.next/` or `next-env.d.ts`.
3. For framework errors, load the relevant Next.js/Tauri skill and version-matched
   guide. Preserve static-export constraints.
4. If a package expects a compiler API, inspect which alias it resolves. Verify
   both CLI versions and a real lint/type-check after installation changes.
5. Keep `strict` enabled; do not weaken compiler options just to clear diagnostics.
   ESLint's recommended TS rules are separate from compiler checks.

## Official Sources

Consulted 2026-11-13.

- [TypeScript 7 and official side-by-side aliases](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/)
- [noEmit](https://www.typescriptlang.org/tsconfig/noEmit.html)
- [TSConfig reference](https://www.typescriptlang.org/tsconfig/)
- [CLI reference](https://www.typescriptlang.org/docs/handbook/compiler-options.html)
