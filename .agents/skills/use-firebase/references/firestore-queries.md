# Firestore Queries, Indexes, Pagination and Pipelines

Sources: [queries](https://firebase.google.com/docs/firestore/query-data/queries),
[indexes](https://firebase.google.com/docs/firestore/query-data/indexing),
[cursors](https://firebase.google.com/docs/firestore/query-data/query-cursors),
[aggregations](https://firebase.google.com/docs/firestore/query-data/aggregation-queries),
[Pipelines](https://firebase.google.com/docs/firestore/pipelines/get-started-with-pipelines).

## Core query workflow

1. Express tenant/owner constraints in the query, then filters, stable ordering and
   a bounded limit. Security Rules are not post-query filters.
2. Verify operator/disjunction/range combinations against the installed SDK and
   database edition. orderBy excludes records without that field.
3. For Standard edition missing-index errors, inspect the generated index proposal,
   add the matching definition to firestore.indexes.json and wait for readiness.
4. Parse documents to DTOs, retain document IDs and return explicit empty results.
5. Test unauthorized queries, missing fields, equal sort values and large result sets.

## Pagination

Use startAfter/endBefore with document snapshots or all necessary ordered field
values, including a deterministic tie-breaker when values collide. Keep filters,
order and page size in the cache key. Reset cursors when they change. Offsets can
read/bill skipped records; cursor pagination is usually preferable.

Independent live pages can overlap or leave gaps as records change ordering. Decide
whether the product needs a live window or stable paginated results. Do not promise
immutable pages while attaching unrelated listeners to each cursor segment.

## Aggregates and search

Core count/sum/average aggregation queries run on the backend and have their own
cost/latency and offline/listener limitations. They do not automatically count pending
local writes. Use write-time aggregates when their consistency model is required.
Full-text search, vector search and complex analysis have product/SDK requirements;
follow the matching official guide instead of downloading every document to filter.

## Enterprise Pipelines

Pipeline APIs use explicit stage ordering, expression functions, projections and
aggregations. Filtering then limiting is not equivalent to limiting then filtering.
Use Enterprise Native-mode documentation and firebase/firestore/pipelines exports
only when supported by the installed version. Do not mix Core query constraints
with Pipeline expressions or infer identical realtime/offline support.

Check query authorization, available stages and execution APIs in the exact SDK.
Use Query Explain/Insights and manually chosen indexes to bound scans; an unindexed
query that succeeds may still become expensive. Standard index assumptions and cost
estimates do not transfer unchanged to Enterprise.
