# Typed Keys and Version-Sensitive Selectors

Source: [official TypeScript guide](https://www.i18next.com/overview/typescript).
The current page includes multiple version notes, including future/new major defaults;
match installed declarations rather than treating the entire page as one version.

## Resource augmentation

Import the actual source-language namespaces and augment i18next's CustomTypeOptions.
The resources type describes one language's namespace map, not the full language map.
Include the declaration in tsconfig. Use strict/strictNullChecks and the workspace
compiler. JSON gives key shapes; literal TS resources (`as const`) or generated
declarations are needed for precise message-literal/interpolation inference.

```ts
import 'i18next';
import type { resources } from './i18n';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common';
    resources: typeof resources['en'];
  }
}
```

The path above assumes the setup resource export is in sibling i18n.ts. Keep runtime
returnNull/returnObjects/separator settings aligned with type options where applicable.
Do not cast arbitrary external strings to translation keys; map known codes to keys.

## Selector decision

- Selectors arrived in v25.4. `enableSelector: true` opts into typed selector calls;
  string keys remain first-class. Announced plans to make selectors the default in
  v26 and deprecate string types in v27 were explicitly dropped by the official guide.
- `enableSelector: 'optimize'` addresses large resource type-checking costs. It does
  not rewrite keys for pluralization: select the appropriate documented key or use
  compatible tooling. Do not add a Vite plugin to this Next project by analogy.
- Newer `'strict'` selector mode requires explicit namespace segments. Confirm the
  installed release supports it before designing wrappers around that syntax.
- strictInterpolationChecks, parseInterpolation and ResourceNamespaceMap are
  version-sensitive. Inspect their documented introduction/defaults and installed types.

## Diagnostics and migration

For `never`, “expected 0 arguments”, or missing completions, check declaration inclusion,
JSON resolution, namespace map, module augmentation and editor compiler. For deep type
instantiation/OOM, reduce accidental broad key unions and consider optimized selectors;
do not hide wrong resources behind any. For wrappers, preserve interpolation option
requirements instead of accepting every key and dropping its variables.

Verify valid keys, deliberately misspelled keys, wrong namespace, missing required
interpolation, count/context and keys generated from a bounded union. Test runtime
resolution too: compiling a selector does not prove the translation resource is loaded.
