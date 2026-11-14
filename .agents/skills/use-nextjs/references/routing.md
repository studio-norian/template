# App Router Routes and Layouts

Sources: [layouts/pages](https://nextjs.org/docs/app/getting-started/layouts-and-pages),
[file conventions](https://nextjs.org/docs/app/api-reference/file-conventions).

## Build the route tree

| Convention | Role |
| --- | --- |
| `page.tsx` | Public leaf UI for a segment. |
| `layout.tsx` | Shared surrounding UI, normally preserved during navigation. |
| `template.tsx` | New component instance for navigations governed by that template. |
| `loading.tsx` | Segment Suspense fallback. |
| `error.tsx`, `global-error.tsx` | Client error boundaries; root replacement for global errors. |
| `not-found.tsx` | Missing-resource UI. |
| `route.ts` | HTTP endpoint; cannot share the same route with a page. |
| `(group)` | Organization/layout choice without a URL segment. |
| `_folder` | Private implementation directory excluded from routing. |
| `[slug]`, `[...slug]`, `[[...slug]]` | Single, catch-all, optional catch-all parameter. |
| `@slot`, `default.tsx` | Parallel UI and fallback for unmatched slot state. |

Root layouts supply `<html lang="…">` and `<body>`. Nested layouts wrap children.
Avoid repeated document tags. Multiple root layouts can cause full document loads
when navigating between them. Layouts do not receive a live `searchParams` prop;
put query-dependent UI in a page or a client hook consumer.

## Async parameters

Next.js 16 page/layout `params` and page `searchParams` are promises. Await them
in async Server Components; use React `use` for promise props in synchronous client
components where appropriate. Client `useParams()` is a separate hook, not a promise.

```tsx
export default async function Page({
  params,
}: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <h1>{slug}</h1>
}
```

Validate external route/query values before using them. Catch-all values are arrays;
optional catch-all can be absent. `generateStaticParams` returns parameter objects
for build-time paths, not full URLs. For static export enumerate every dynamic path;
unknown paths cannot be generated later by a bundled Next.js server.

## Parallel and intercepting routes

Parallel slots are props to their layout and do not add URL segments. Provide
explicit `default.tsx` fallbacks for slots; Next.js 16 requires them. Test direct
reloads as well as soft navigation because the router cannot reconstruct every
slot's previous active state on a hard load.

Intercepting conventions `(.)`, `(..)`, `(..)(..)`, `(...)` address route segments,
not raw filesystem depth; groups and slots affect that distinction. Typical use:
show a modal on soft navigation while the canonical URL has a full-page direct view.
Verify close/back/forward and unmatched routes. Intercepting routes are not supported
by static export; do not apply the hosted modal recipe blindly to this project.

See [navigation](navigation.md) for query updates and [errors](errors.md) for 404s.
