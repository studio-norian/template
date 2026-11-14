# Navigation, Prefetching, and UI State

Sources: [navigation](https://nextjs.org/docs/app/getting-started/linking-and-navigating),
[prefetching](https://nextjs.org/docs/app/guides/prefetching),
[state preservation](https://nextjs.org/docs/app/guides/preserving-ui-state).

## Choose an API

- Use `Link` from `next/link` for ordinary internal navigation and accessible links.
- App Router imperative navigation uses `useRouter` from `next/navigation`;
  Pages Router uses `next/router`. Their properties/events are not interchangeable.
- Use `usePathname`, `useSearchParams`, `useParams`, and selected-layout-segment hooks
  for client observations. Hooks require a Client Component.
- `push` adds history; `replace` updates it; `back`/`forward` navigate existing history.
  `refresh` requests fresh router output but is not general server-cache invalidation.
- Use `redirect`/`permanentRedirect` in supported server contexts, or configured
  redirects on server deployments. Static hosting needs its own redirect mechanism.

Construct URLs with URL/URLSearchParams, preserve unrelated query keys, and validate
untrusted destinations rather than handing arbitrary schemes to router navigation.
Use links rather than click-only divs; test focus and scroll behavior after navigation.

## Static rendering and queries

For a prerendered page, put `useSearchParams` in a small client subtree with an
appropriate Suspense boundary. Production builds can reject a missing boundary
even when development seems fine. Do not fix that by making a static-export route
request-rendered. Server page `searchParams` depends on request data; use a browser
query consumer when runtime filtering belongs entirely to the static application.

## Prefetch models

Inspect `cacheComponents` and `partialPrefetching` before describing Link behavior.
With current Partial Prefetching, default links prefetch an App Shell; `prefetch={true}`
can include cached destination-URL-dependent content and costs per-link server work.
`prefetch={false}` disables automatic prefetch for that link. Previous-model behavior
depends on static/dynamic routes and loading boundaries. Measure in production:
development does not reproduce all prefetch optimizations.

Keep side effects out of rendering: a prefetched component can run before a click.
Use `useLinkStatus` for supported pending navigation feedback; do not globally
disable prefetch to hide a render-time mutation. For advanced stage control, read
the exact `prefetch`, `navigation`, `instant`, and segment-prefetch API pages.

## State and transitions

Shared layouts preserve state. With Cache Components, Activity can preserve hidden
page state too; do not assume navigation always unmounts a page. Reset transient
dialogs/status intentionally, preserve drafts where useful, and clean up subscriptions
and media in effects. Authentication changes must not reveal stale user-specific UI.
Use visibility-aware selectors in tests because hidden previous UI can remain in DOM.

View transitions are available in the current App Router without the removed
experimental flag. Consult the installed guide before adding React transition APIs;
respect reduced motion. Verify direct load, Link navigation, refresh, and back/forward.
