# Cache Components and Revalidation

Sources: [caching](https://nextjs.org/docs/app/getting-started/caching),
[revalidating](https://nextjs.org/docs/app/getting-started/revalidating),
[keeping pages static](https://nextjs.org/docs/app/guides/keeping-pages-static).

Use this model only when `cacheComponents` is enabled and the deployment supports
the required behavior. Current recommended new-app defaults enable it and Partial
Prefetching; this existing starter does not inherit those flags automatically.
Read the installed guide before enabling either; adoption changes rendering semantics.

## Define a cache

```ts
import { cacheLife, cacheTag } from 'next/cache'

export async function getCatalog() {
  'use cache'
  cacheLife('hours')
  cacheTag('catalog')
  const response = await fetch('https://example.com/catalog.json')
  if (!response.ok) throw new Error('Catalog request failed')
  return response.json()
}
```

The endpoint is illustrative; use the actual data source. Apply the directive to
async functions/components or supported file exports. Arguments and captured values
participate in cache identity; verify serialization constraints. Pair cached work
with an explicit lifetime that expresses freshness rather than copying a default.

- `cacheLife` defines browser staleness, server revalidation, and expiration windows.
  Profiles and minimum prerender lifetimes are version-sensitive.
- `cacheTag` labels entries inside a cache scope for later invalidation.
- `revalidateTag(tag, 'max')` marks entries stale for stale-while-revalidate; it is
  available in Actions and Route Handlers. Do not use the deprecated one-argument form.
- `updateTag(tag)` expires entries for read-your-own-writes, only in Server Actions.
- `revalidatePath(path, type?)` targets route output/data; choose page/layout scope
  deliberately and read exact semantics for dynamic patterns and handler invocation.
- `refresh()` in an Action refreshes the client router, not every underlying cache.

## Static shell and runtime work

Predictable synchronous work and sufficiently long-lived cached work can prerender.
Uncached async work and request data go under meaningful Suspense boundaries; they
stream at request time. A Suspense fallback is not a replacement for authorization.
Read request values outside shared caches, then pass deliberate inputs to cached
helpers. Never accidentally share one user's protected data under another's key.

`use cache: private` supports request-dependent output retained in the browser;
`use cache: remote` uses a configured durable shared handler. Their costs, flags,
and capabilities require exact API review. In-memory results can disappear between
serverless invocations; durable entries are still deployment-scoped by cache identity.

Partial Prefetching adds App Shell and per-link stages. `ensureStatic` can constrain
`shell`, `prefetch`, or complete `navigation`; these are not synonymous with
`output: 'export'`. `prefetch()` and `navigation()` defer subtrees to later stages.
Read their exact APIs when optimizing a route rather than treating them as generic
performance switches. Unknown dynamic params may use hosted ISR/App Shell behavior;
static export still needs known routes and cannot fill runtime holes later.

## Verification

Test first render, repeated request, separate identities, mutation, invalidation,
and subsequent navigation in production. Distinguish browser state, server cache,
prerendered output, and CDN responses. Use the deployment's cache coordination model
for multiple instances; a local invalidation result alone does not prove global freshness.
