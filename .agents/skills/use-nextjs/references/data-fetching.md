# Fetching Data

Sources: [fetching](https://nextjs.org/docs/app/getting-started/fetching-data),
[client fetching](https://nextjs.org/docs/app/guides/client-side-data-fetching).

## Choose the execution location

| Need | Approach |
| --- | --- |
| Public data available at build | Async Server Component/build-time loader; export snapshots it. |
| Request-specific protected data | Server data layer on a supported server deployment. |
| Browser interaction, polling, live filters | Client fetch/state or existing query library. |
| Desktop filesystem/native operations | Existing Tauri integration invoked in the desktop runtime. |

Fetch directly from the source in Server Components rather than making a loopback
HTTP request to the app's own Route Handler. Build-time code may run when no server
is listening. Keep database credentials and server-only dependencies outside client
imports; only serialize data needed by the UI.

## Read workflow

1. Specify freshness, identity scope, and loading/error/empty behavior.
2. Inspect the effective cache model and read its reference; do not assume all
   `fetch` calls persist across requests or that uncached fetch always forbids prerender.
3. Check `response.ok` before decoding; distinguish transport failures, invalid
   responses, missing resources, and domain errors.
4. Start independent operations together and await with `Promise.all` when they
   should fail together; preserve explicit sequencing for genuine dependencies.
5. Stream independent server content under Suspense where supported. Use `loading`
   for segment feedback and local boundaries for smaller independent work.
6. Verify production behavior, not just HMR responses.

React `cache` deduplicates compatible calls within a server render pass; it is not
a durable cross-request data cache and does not deduplicate Route Handler/Action
calls as if they were a render pass. Keep the wrapper at module scope and pass
stable arguments. Persistent caching uses the selected Next.js cache model.

## Client data

Reuse an installed SWR or TanStack Query setup if present; their guides explain
initial server data, hydration, query keys, deduplication, and coordinated invalidation.
They are optional dependencies, not prerequisites for every client fetch. In this
project additions require a user decision.

For direct effect-based fetching, cancel/ignore obsolete results on dependency
changes and unmount, provide loading/error UI, and avoid stale-response races.
Query keys must include values that change the result, including identity when relevant.
After a mutation, update/invalidate the actual client cache as well as any server cache;
`router.refresh()` does not magically invalidate a third-party query library.

Static exports cannot use server secrets at runtime. Client requests to remote APIs
need a real allowed endpoint and its CORS/auth behavior; `/api/...` is not an implicit
backend inside `out/`. Do not add a remote service merely to satisfy an example.
