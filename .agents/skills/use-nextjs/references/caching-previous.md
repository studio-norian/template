# Caching without Cache Components

Source: [previous model](https://nextjs.org/docs/app/guides/caching-without-cache-components),
[ISR](https://nextjs.org/docs/app/guides/incremental-static-regeneration).

Use when `cacheComponents` is absent/false. Do not mix this model's route flags
with Cache Components recipes without reading the migration guide.

## Separate the layers

- Render-pass request memoization/React `cache` avoids duplicated work in a render.
- Data cache persists explicitly cached fetch/non-fetch results across requests.
- Full route output can be prerendered and cached separately from individual reads.
- Browser router cache stores navigation payloads; CDN/browser HTTP caches add more layers.

Inspect the installed `fetch` documentation for defaults. Current fetches are not
persistently cached by default, yet a route can still be prerendered at build time.
Use `{ cache: 'force-cache' }` for explicit caching and `{ cache: 'no-store' }`
for uncached reads where supported. `next: { revalidate: seconds, tags: [...] }`
controls cached fetch freshness/invalidation. Avoid contradictory options.

`unstable_cache` caches non-fetch work; provide keys/tags and freshness deliberately.
Read cookies/headers outside it and pass required values explicitly. React `cache`
is not a replacement for its persistent-cache semantics.

## Route configuration

`dynamic`, `revalidate`, and `fetchCache` are previous-model segment controls.
`dynamic = 'force-dynamic'` requests runtime rendering; `dynamic = 'error'` rejects
incompatible dynamic work; `force-static` can force request APIs to empty values
and must not be used to hide a broken personalization requirement.

Route `revalidate` must be statically analyzable. In a server deployment, the lowest
revalidation interval across relevant layouts/pages can affect the entire route.
Read cross-segment compatibility before adding a parent `fetchCache` override.

`generateStaticParams` selects build-time dynamic paths. `dynamicParams` controls
unknown params in supported hosted deployments. Static export needs all paths
generated and cannot rely on on-demand path generation or ISR.

## Revalidation and ISR

Time-based ISR serves cached content and regenerates according to the configured
strategy when requests arrive; it is not a background cron updating files at an
exact wall-clock interval. On-demand invalidation uses tags/paths from supported
server contexts. Use current `revalidateTag(tag, 'max')` semantics, and `updateTag`
in Actions when immediate read-your-writes is required.

Investigate stale data by tracing the source → data cache → route output → CDN →
browser cache. A router refresh can retrieve the same cached server result. Dev/HMR
caching differs from production; test a production server build when the project
actually has a server deployment. For static export, freshness means rebuild/redeploy
or client/native data refresh, not a server revalidation API.
