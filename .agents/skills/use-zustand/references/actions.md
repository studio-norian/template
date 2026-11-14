# Actions, Async Work, and External Calls

Sources: [External actions](https://zustand.docs.pmnd.rs/learn/guides/practice-with-no-store-actions),
[Beginner TypeScript](https://zustand.docs.pmnd.rs/learn/guides/beginner-typescript),
[Flux practice](https://zustand.docs.pmnd.rs/learn/guides/flux-inspired-practice).

Colocating actions with state makes a self-contained store. An ordinary action can
be called through store.getState().action() outside React; a hook call is unnecessary.
External functions wrapping store.setState are also supported and can facilitate
code splitting. Bind them to the intended instance instead of accidentally targeting
a global store when consumers use scoped ones.

Define domain actions such as renameDocument or completeTask where they protect
invariants. Generic setters can be useful but should not force callers to know every
dependent field. A setter accepting either a value or updater needs that union in
its own type and implementation; custom actions do not inherit React's setter contract.

## Fresh state and atomic transitions

Use set(state => partial) when the next value depends on current state. get() can read
other fields/actions after initialization. If an operation changes several related
fields, return all changes from one set. Calling two existing actions sequentially
can expose an intermediate state to subscribers and trigger multiple persist writes.
Independent stores do not offer a built-in multi-store transaction.

## Asynchronous action workflow

In this project, remote/native reads and mutations belong to TanStack Query. Use the
workflow below for store-owned operations such as preference hydration or local client
work, or to understand generic Zustand examples. Do not build a competing fetch cache
in a store. Native-backed persisted preferences still need an explicit storage adapter.

Zustand accepts async actions without special middleware, but provides no automatic
fetch cache, retry, cancellation, deduplication or race protection.

1. Capture the operation's identity/key and set pending/error state deliberately.
2. Await the actual native/remote operation; check HTTP status if using fetch.
3. Treat decoded data as unknown and validate the external contract when needed.
4. Apply the result only if it still belongs to the active request/document/session.
5. Report expected failure and clear pending only for the operation that owns it.

An epoch/request ID or AbortController can prevent an older response from overwriting
a newer one. A single pending boolean may be insufficient for parallel operations.
After await, a previously captured get() snapshot can be stale: use a functional
update or re-read relevant fields. Don't clear a new error/pending flag from an old
request's finally block. Reset/logout must invalidate in-flight results too.

TypeScript's `const data: Result = await response.json()` does not validate the server
response. The beginner guide uses simplified examples; load use-zod when implementing
schema validation. Its `/api/...` examples are illustrative endpoints, not routes
available in this starter's static export.

Keep selectors/render pure; start effects from user actions or deliberate lifecycle
effects. Test success, failure, retry, out-of-order completion and disposal relevant
to the feature. Keep existing server-state libraries as the owner of cached remote data.
