# Keys, Functions, Options and Status

Sources: [keys](https://tanstack.com/query/latest/docs/framework/react/guides/query-keys),
[functions](https://tanstack.com/query/latest/docs/framework/react/guides/query-functions),
[query options](https://tanstack.com/query/latest/docs/framework/react/guides/query-options),
[disabling](https://tanstack.com/query/latest/docs/framework/react/guides/disabling-queries),
[TypeScript](https://tanstack.com/query/latest/docs/framework/react/typescript).

## Cache identity

Use top-level arrays containing serializable, deterministic values. Object-property
order is hashed deterministically; array order matters. Include filters, sort, page,
entity ID, tenant and other inputs used by queryFn that change the result. Don't put
tokens/secrets/functions in keys. Normalize equivalent filter states deliberately.
Use hierarchy for invalidation, for example `['records', accountId, 'list', filters]`
and `['records', accountId, 'detail', id]`.

Finite and infinite caches must use different keys: their data shapes differ. Clear
or isolate protected caches when account scope changes. Query deduplication is based
on key identity, not merely calling the same service function.

## Function contract and typed reuse

Query functions return a promise of defined data or throw/reject. `fetch` does not
reject on HTTP 4xx/5xx: check response.ok. Validate unknown JSON at the external boundary
with Zod. Do not type-assert an unvalidated response and call it validated.

```ts
import { queryOptions } from '@tanstack/react-query';

type RecordSummary = { id: string; title: string };
type LoadRecord = (id: string, signal: AbortSignal) => Promise<RecordSummary>;

export const recordOptions = (id: string, load: LoadRecord) => queryOptions({
  queryKey: ['records', 'detail', id] as const,
  queryFn: ({ signal }) => load(id, signal),
  staleTime: 30_000,
});
```

The injected load function must represent the same data boundary for this key. Add
account/server scope if it varies. queryOptions preserves inference when shared by
useQuery, prefetchQuery and cache APIs. Prefer inference from a properly typed fetcher
over specifying only some generics and losing select/key inference.

## Conditions and rendering

Use enabled for a real dependency (for example available entity ID), not as a blanket
imperative replacement for key-driven fetching. skipToken provides type-safe disabling
in supported versions; refetch cannot invoke a missing queryFn with skipToken.
Disabled queries ignore normal automatic invalidation/refetch behavior; document why.

status describes data outcome (pending/error/success), fetchStatus describes execution
(fetching/paused/idle). isPending without active fetching can occur for disabled/paused
queries. isLoading combines pending and fetching in v5. Render background isFetching
without discarding existing data. A refetch failure may coexist with usable data.
Empty successful data is different from no data yet. Do not mirror every result into
component state with an effect; derive presentation directly unless editing a draft.
