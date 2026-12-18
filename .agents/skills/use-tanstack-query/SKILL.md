---
name: use-tanstack-query
description: Build, explain, debug, test and migrate TanStack Query for React. Use for query keys/functions/options, caching, loading/error states, mutations, invalidation, optimistic updates, pagination, infinite queries, cancellation, persistence/offline behavior, Suspense and native Tauri integration.
---

# Use TanStack Query

## Responsibility

Own asynchronous server or native data. Keep UI-only preferences in use-zustand.

**Acceptance.** Test key separation, invalidation and failure recovery without leaking cached identities.

## Purpose and Scope

Manage asynchronous remote/native-backed data with @tanstack/react-query. Keep
server/native state in Query, form drafts in RHF and shared client preferences in
Zustand. This skill targets the React v5 API family; verify the installed minor too.

## Inputs and Prerequisites

Inspect dependencies, QueryClient/provider lifetime, data services/generated commands,
schema boundaries, authentication scope and existing key factories. Establish data
freshness, retry/idempotency, cancellation and persistence requirements.
Resolve installation/provider status from root context and code; for form/native/store
boundaries read [application state](../../state/app.md).

## Reference Routing

Start with [index](references/index.md). Use [sources](references/sources.md) for
version provenance. Read only relevant topics; all reference paths are skill-relative.

## Workflow

1. **Model:** identify authoritative data and its async boundary. Decide query versus
   mutation by side effects, not merely HTTP method or a function's name.
2. **Key:** include every input that changes the result, plus user/tenant scope where
   needed. Keep finite and infinite query shapes on distinct keys.
3. **Fetch:** implement a typed function returning defined validated data or rejecting;
   pass cancellation signals where supported and normalize result-object errors.
4. **Configure:** choose staleTime/gcTime, retry, enabled/dependencies and network mode
   intentionally. Keep the QueryClient stable across normal renders.
5. **Render:** distinguish initial pending, background refetch, paused, empty, error
   and stale-data-with-error states. Preserve useful data and RHF drafts.
6. **Mutate:** reconcile affected caches by immutable updates and/or invalidation;
   choose pessimistic or concurrency-safe optimistic behavior.
7. **Verify:** use [verification](references/verification.md) for isolation, race,
   offline and actual-boundary checks. Run project checks for implementation changes.
8. **Report:** identify key/data ownership decisions and checks actually performed.

## Expected Output and Recovery

Deliver typed service/query options, scoped keys, reusable hooks where useful, UI
states and explicit mutation/cache reconciliation. For stale UI inspect key identity,
invalidation filters and observer status before forcing remounts. For repeated calls
inspect client lifetime and defaults before globally disabling refetch. For an error
shown as success inspect whether the service actually rejects.

## Example

“Load native records and refresh after saving”: read queries, mutations and native
integration; wrap generated commands, normalize errors, scope keys, await relevant
invalidation and preserve editor drafts. Pure local toggle state does not need Query.
