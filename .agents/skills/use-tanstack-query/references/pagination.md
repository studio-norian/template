# Pagination, Infinite Queries and Orchestration

Sources: [paginated queries](https://tanstack.com/query/latest/docs/framework/react/guides/paginated-queries),
[infinite queries](https://tanstack.com/query/latest/docs/framework/react/guides/infinite-queries),
[dependent queries](https://tanstack.com/query/latest/docs/framework/react/guides/dependent-queries),
[parallel queries](https://tanstack.com/query/latest/docs/framework/react/guides/parallel-queries),
[prefetching](https://tanstack.com/query/latest/docs/framework/react/guides/prefetching).

## Finite pages

Include page/cursor and all filters in the key. Use placeholderData with keepPreviousData
in v5 to keep prior-page data while fetching a different key. Inspect isPlaceholderData
before enabling a next-page action based on prior results. Placeholder data is not
written as actual fetched cache data; initialData seeds the cache and its age matters.
Reset or clamp page when filters change according to product semantics.

## Infinite lists

useInfiniteQuery requires initialPageParam and getNextPageParam in v5. Return undefined
or null when no next page exists, and distinguish cursor zero/empty values from absence.
Use pageParam in the fetcher instead of a closed-over component cursor. Maintain
`{ pages, pageParams }` shape when selecting/updating cached data.

Guard fetchNextPage with hasNextPage and the relevant fetching state; do not call it
unconditionally from an observer loop. Background refetch and page fetching share the
same cache; check cancelRefetch behavior before allowing overlap. Configure maxPages
for bounded memory with correct next/previous page logic. A virtualized DOM does not
by itself bound the number of cached pages.

## Dependencies and concurrency

Use independent useQuery calls or useQueries for dynamic parallel sets. Never call
hooks in a changing-length loop. Enable dependent queries only when the upstream value
exists; avoid accidental waterfalls when the API could fetch independently or in bulk.
Under Suspense, use the documented parallel suspense API rather than assuming sibling
hooks all start before the first suspends.

Prefetch on a meaningful navigation/hover boundary with the same queryOptions/key.
fetchQuery returns data or throws; prefetchQuery warms without returning data to the
caller; ensureQueryData has its own cache/revalidation semantics. Check the exact API
before using one as a readiness guarantee. Prefetch freshness should align with the
eventual consumer so mounting does not immediately refetch needlessly.

Verify filter changes, empty/final pages, cursor reuse, duplicates, retry after a page
failure and background updates. Stable entity IDs are required for rendering/selection;
row indexes are not durable cache or UI identities.
