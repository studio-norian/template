# Cancellation, Errors and Network Behavior

Sources: [cancellation](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation),
[retries](https://tanstack.com/query/latest/docs/framework/react/guides/query-retries),
[network modes](https://tanstack.com/query/latest/docs/framework/react/guides/network-mode),
[window focus](https://tanstack.com/query/latest/docs/framework/react/guides/window-focus-refetching).

Pass Query's AbortSignal to fetch/transport APIs that support it. Simply receiving a
signal does not cancel underlying work. By default an unused unresolved query may
still complete and populate cache; consuming the signal changes cancellation behavior.
cancelQueries can revert query state, but cannot magically stop an arbitrary Rust command.
Do not turn an aborted request into a misleading user-facing service failure.

Normalize HTTP/native/domain errors at the service boundary. A resolved `{status:
'error'}` object is success to Query unless unwrapped into a thrown error. Keep useful
domain codes for localization; TypeScript promise rejection values remain unknown.
Do not retry schema errors, authorization failures or invalid input indiscriminately.
Choose bounded backoff for transient faults and expose manual retry when appropriate.

## Network modes

online is the normal network-dependent policy. always is appropriate for operations
that can genuinely run without network, such as a local native database read; it is
not a universal desktop default because some Rust commands access remote services.
offlineFirst supports an initial attempt with subsequent offline pause behavior for
cache/service-worker-like strategies. Read the actual mode contract before selecting it.

Browser online status does not prove the remote endpoint is reachable. Likewise a
disconnected network should not block a local disk operation. Distinguish paused from
actively loading in UI. Configure focusManager/onlineManager listeners only when the
environment needs custom events and always clean up subscriptions.

## Error boundaries and races

Use throwOnError where an error boundary is the intended presentation. Suspense error
reset needs the documented QueryErrorResetBoundary/reset lifecycle; resetting only the
visual boundary may immediately throw the same query state. Keep stale useful data
visible on background failures when the product allows it.

Changing query keys isolates read results but does not guard unrelated side effects
in custom callbacks. Native cancellation may require an explicit operation ID and
cancel command. Mutations are not automatically reversible or abortable; a rejected
frontend wait does not prove the backend operation was rolled back.
