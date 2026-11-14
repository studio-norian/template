# Tauri, Specta and State Boundaries

Sources: [query functions](https://tanstack.com/query/latest/docs/framework/react/guides/query-functions),
[Tauri Specta](https://specta.dev/docs/tauri-specta).
Load use-specta/use-tauri2 for generated command and native changes.

## Native adapter contract

1. Generate command bindings from Rust before frontend checking.
2. Identify error mode: a rejecting command can be returned directly; a result object
   must be unwrapped and its error thrown for Query to enter error state.
3. Validate external/untrusted data with the intended Zod boundary when required.
   Generated TypeScript is not runtime validation.
4. Call the actual native boundary only after availability is established. Provide
   an explicit normal-browser unavailable/mock mode if the product requires preview.
5. Select always networkMode only for truly local commands. Set retry intentionally.

Illustrative adapter for an already-generated Result-mode command:

```ts
import { commands } from './bindings';

export async function loadRecords() {
  const result = await commands.listRecords();
  if (result.status === 'error') throw result.error;
  return result.data;
}
```

The command name/shape is illustrative and must come from generated output. Framework
failures can still reject. Prefer a normalization layer that preserves useful domain
codes and provides consistent unknown-error handling to the UI.

Native events can invalidate keys or update cache from authoritative payloads. Register
listeners once per intended scope, handle async unlisten acquisition racing unmount,
and invalidate only the affected keys. Events and command responses may arrive in
either order; use entity/version identity if ordering matters. Query cancellation
does not stop Rust work without an explicit native cancellation contract.

## Forms and preferences

RHF owns editable drafts; initialize when the record identity is accepted and avoid
overwriting dirty fields on every background refetch. After save, reconcile Query's
canonical data and reset the form baseline deliberately. Catch mutateAsync failures
and preserve the user's draft. Mantine renders state and errors.

Zustand owns shared client state/persisted preferences, not a duplicate mirror of all
query records. Locale belongs in a key only when it changes fetched data; local i18next
formatting of the same record need not split the cache. Authentication/tenant changes
must prevent old scoped data being shown under a new identity.
