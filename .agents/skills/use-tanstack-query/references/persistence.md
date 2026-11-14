# Persistence, Offline Work and Multiple Windows

Sources: [persistQueryClient](https://tanstack.com/query/latest/docs/framework/react/plugins/persistQueryClient),
[async persister](https://tanstack.com/query/latest/docs/framework/react/plugins/createAsyncStoragePersister),
[broadcast client](https://tanstack.com/query/latest/docs/framework/react/plugins/broadcastQueryClient),
[mutations](https://tanstack.com/query/latest/docs/framework/react/guides/mutations).

Query cache persistence is optional and is separate from Zustand's persisted client
preferences. Decide exactly which queries/mutations may survive reload, the storage
adapter, serialization, expiry, user scope and schema/version buster. Do not persist
every response by default or treat cache persistence as the authoritative database.

Use compatible official persistence packages and PersistQueryClientProvider when
restoration must be coordinated with fetching. An async native storage adapter must
implement the documented promise contract; browser localStorage is not the same API.
Access browser/native storage only in the supported runtime, not during static build.

Align gcTime with persistence maxAge so restored data is not unexpectedly collected
early. Treat buster changes and account switching as intentional cache invalidation.
Use dehydration filters for appropriate data and verify serialization of non-JSON
values. Handle corrupted/unavailable storage and restoration failure without freezing
the application. Avoid writing an empty unhydrated cache over useful stored state.

## Offline mutations

Persisted mutation state cannot serialize mutationFn. Register a default function
under the matching mutationKey before resuming paused mutations after restore.
Use stable variable shapes and compatible schema versions. Resume only after the
required authentication/native boundary is ready; handle permanently invalid operations.

Offline retries require server/native idempotency or conflict resolution. A queue of
mutations is not a transaction, and an app restart can occur after the authoritative
write but before local acknowledgement. Verify duplicate delivery and partial success.

## Multiple WebViews

Each Tauri window has its own JS QueryClient. Persistent storage does not make caches
reactively coherent. Use deliberate native events/invalidation or a compatible
cross-context mechanism. The official broadcast plugin is experimental; inspect its
current support/version contract rather than treating it as automatic native sync.
Remove listeners on teardown and avoid invalidation feedback loops between windows.
