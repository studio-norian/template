# Tests, Diagnostics and v5 Migration

Sources: [testing](https://tanstack.com/query/latest/docs/framework/react/guides/testing),
[v5 migration](https://tanstack.com/query/latest/docs/framework/react/guides/migrating-to-v5).

Use a fresh QueryClient per test, isolate providers/caches and disable retries when
testing immediate failure. Await state transitions; don't rely on arbitrary sleeps.
Test the real query/mutation contract through a controlled service boundary. Clear
clients/listeners after tests and handle timers deliberately. A mocked success-only
hook does not verify cache invalidation, loading or retry behavior.

## Meaningful acceptance cases

- Two inputs/users create distinct keys; equivalent filters reuse intended data.
- Initial pending, empty success, background refetch and stale-data error render correctly.
- A domain error object becomes rejection; permanent failures do not retry endlessly.
- Save updates/invalidation reach all affected views while preserving active drafts.
- Older reads and concurrent optimistic failures cannot overwrite a newer accepted value.
- Final/failed infinite pages, filter changes and repeated load-more events remain correct.
- Persistence restore, schema busting, account switch and duplicate offline delivery work.
- Native calls stay out of prerender and normal browser paths; listeners clean up.

## Migration map

v5 uses object-form APIs, gcTime instead of cacheTime, pending terminology, dedicated
Suspense hooks and initialPageParam for infinite queries. keepPreviousData moved to
placeholderData usage; query onSuccess/onError/onSettled callbacks were removed from
queries (mutation callbacks remain). useErrorBoundary became throwOnError. Review
hydration/default-merging and TypeScript requirements in the official migration guide.
Minor releases also add APIs/change documented callback context; do not label all
current examples simply “works on every v5”.

For refetch storms inspect client recreation, staleTime, focus/reconnect, polling and
unstable key values. For absent updates inspect key filters, disabled/static queries,
wrong client/provider and in-place cache mutation. For tests that hang inspect retries,
timers and unsettled promises before increasing timeouts.

Run applicable project build/type checks for application work. This documentation-only
skill addition is verified with check:agents and source/reference review, not application
runtime claims.
