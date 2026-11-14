# Setup, Packages, and Runtime

Sources: [Introduction](https://zod.dev/), [Classic](https://zod.dev/packages/zod),
[Mini](https://zod.dev/packages/mini), [versioning](https://zod.dev/v4/versioning).

## Select deliberately

Inspect package.json, lockfile and existing imports before installing anything. Zod
is a runtime dependency when application execution parses data; a type-only use does
not itself validate. Use the project's package manager and approved dependency range.
The documented TypeScript baseline is 5.5+ with strict:true; strictNullChecks affects
inferred requiredness. JavaScript users still get runtime validation.

| Import | Intended use |
| --- | --- |
| `import * as z from 'zod'` | Current Classic fluent application API; root meaning depends on package major. |
| `zod/v4` | Explicit v4 Classic subpath where exported by the installed package. |
| `zod/mini` / `zod/v4/mini` | Functional, tree-shakable Mini API. |
| `zod/v4/core` | Shared low-level types/functions for library authors and custom implementations. |
| `zod/v3` | Legacy compatibility, not a new application default. |
| `@zod/mini` | Standalone Mini distribution documented from 4.5; check exact compatibility. |

Do not mix root v3 and v4 schema types or assume Mini offers every fluent Classic
method. Shared Core permits integrations to accept both v4 variants. Read
[library authors](library-authors.md) for peer dependencies and generic preservation.

## Runtime availability

Standard schema validation runs in Node and browsers without a framework server.
File, URL, TextEncoder, atob/btoa, Buffer and crypto availability depends on the
runtime/recipe. Don't import a Node-only codec into a client bundle. Constructing
schemas that reference unavailable browser classes during prerender can fail before
parse is called. Check target globals or isolate runtime-specific code appropriately.

Do not enable compilation globally or alter CSP solely to make an example work.
Compilation has runtime-code-generation and bundle implications; see [performance](performance.md).
For static Next.js/Tauri, execute client/native integration in its supported lifecycle.

Schema methods generally return new instances. Reuse stable schemas for stable
contracts; instantiate per request only when context genuinely changes. Avoid global
locale/registry/request-state mutation that leaks across concurrent consumers.
