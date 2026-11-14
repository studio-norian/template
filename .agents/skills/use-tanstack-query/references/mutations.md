# Mutations, Invalidation and Optimistic Updates

Sources: [mutations](https://tanstack.com/query/latest/docs/framework/react/guides/mutations),
[invalidation](https://tanstack.com/query/latest/docs/framework/react/guides/query-invalidation),
[updates from responses](https://tanstack.com/query/latest/docs/framework/react/guides/updates-from-mutation-responses),
[optimistic updates](https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates).

Use mutationFn for operations with side effects. Pass one typed variables object when
multiple inputs are required. mutate is fire-and-handle-through-callbacks; mutateAsync
returns a promise that must be caught/awaited by the caller. Reset clears mutation
observer state; it does not undo an already completed native/server operation.

## Reconciliation

Choose one or both strategies based on authoritative output:

1. Use immutable setQueryData when the response is the canonical complete record.
2. Invalidate affected list/detail/aggregate keys when their result may have changed.

Don't create an incomplete detail record from a partial response. Don't assume Query
is a normalized entity cache that automatically updates every list. Invalidation uses
filters/prefixes; use exact when intended. Active matching queries normally refetch;
inactive queries can simply become stale until used. Check disabled/static exceptions.

```ts
// Inside useMutation options, with an existing QueryClient:
onSuccess: async (saved) => {
  queryClient.setQueryData(['records', 'detail', saved.id], saved);
  await queryClient.invalidateQueries({ queryKey: ['records', 'list'] });
}
```

This is a callback fragment: keys must match the actual factories/account scope.
Await invalidation when the mutation should remain pending until refreshed views are
ready. Avoid navigation/reset before the accepted response is reconciled if that would
lose relevant feedback or edits.

## Optimistic algorithm

Use optimism only when the UI can predict the result. Cancel conflicting in-flight
reads, capture an immutable snapshot, apply the optimistic change, rollback on failure
and reconcile/invalidate on settle. Current callback APIs include onMutateResult and
context; older v5 minors have different callback arguments. Inspect installed types
before copying a callback signature from the live docs.

A whole-cache snapshot rollback can erase a newer concurrent mutation. Use per-entity
serialization via supported scope.id, version checks, operation-aware rollback or
UI-only optimistic overlays where appropriate. Temporary IDs must reconcile with
server/native IDs. Deleting or reordering requires special attention to filters/pages.
Retries need idempotency, not merely an optimistic rollback.

## Lifecycle traps

Mutation hook callbacks execute per operation; per-call mutate callbacks may not run
after unmount and have last-observer behavior with consecutive mutations. Put durable
cache consistency work in the correct lifecycle, not only in a component's per-call
callback. Operations normally run in parallel and may finish out of order. Disabling a
button prevents one UI path, not all duplicate/native operations. Define real concurrency
and idempotency at the authoritative boundary when required.
