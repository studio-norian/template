---
name: use-zustand
description: Build, explain, debug, test, and migrate Zustand state management. Use for React and vanilla stores, immutable updates, selectors and equality, subscriptions, scoped stores, slices, async actions, TypeScript, persist and hydration, middleware, SSR/Next.js, URL state, resets, and version migration.
---

# Use Zustand

## Responsibility

Own client stores and hydration. Keep remote cache policy in use-tanstack-query.

**Acceptance.** Test hydration, invalid storage, reset and selector behavior.

## Purpose and Scope

Implement predictable shared state with explicit ownership, immutable transitions,
stable subscriptions and deliberate persistence. Diagnose problems against installed
Zustand/React versions. References synthesize the official Learn and Reference guides,
including historical migrations and source-verified documentation discrepancies.

## Inputs and Prerequisites

Use `config/storage.ts` for keys. Inspect preference restoration in `providers/app-providers.tsx` before changing hydration.

- Inspect project rules, manifests/lockfiles, current stores, React/runtime versions,
  existing state/form/query libraries, persistence adapters and available checks.
- Determine the state owner and lifetime: application, route, document, component
  subtree, request or native window. Identify consumers, invariants and reset behavior.
- Check installed exports/types and optional dependencies before choosing middleware.
  Current guidance targets v5; older snippets can depend on v3/v4 or pre-React-18 behavior.
- Resolve installation/storage configuration from root context and code; read
  [application state](../../state/app.md) for Query/form ownership. Its Next.js
  UI is statically exported into Tauri, with no runtime Next.js server/API/Server Actions.

## Reference Routing

Use [index](references/index.md) to select topics. Start with [fundamentals](references/fundamentals.md)
and [store APIs](references/stores.md); load [selectors](references/selectors.md) for
React consumers and [persistence](references/persist.md) plus [hydration](references/hydration.md)
when data survives reload. Consult [migration](references/migration.md) for version
changes and [sources](references/sources.md) for official page coverage.
Paths are skill-relative; application paths and commands are project-root-relative.

## Workflow

1. **Inspect.** Trace ownership, store creation, mutations, subscriptions and cleanup.
   Reproduce the failure or establish the requested observable behavior.
2. **Model.** Keep the smallest canonical state; derive cheap computed values. Choose
   a bound hook or vanilla factory, scope, action contract, update atomicity and reset
   baseline. Here RHF owns form drafts and Query owns remote/native query results;
   use Zustand for shared client state and deliberately persisted preferences.
3. **Implement.** Use immutable set/setState updates and narrow stable selectors.
   Add middleware only for needed behavior. Preserve action types through composition
   and dispose external subscriptions. Handle async failure and stale results explicitly.
4. **Persist/integrate.** If required, define serialized fields, storage envelope,
   schema validation/migration, merge policy, hydration readiness and storage errors.
   Match server/client initial snapshots and verify the actual native/remote boundary.
5. **Verify.** Follow project checks. Exercise relevant transitions, dependent consumers,
   reset/remount, concurrent work, hydration/reload and cleanup. Use meaningful behavior
   tests when warranted; distinguish browser interactions from native persistence checks.
6. **Report.** State files, state lifetime/behavior, version assumptions, checks run and
   unresolved limitations. Do not equate successful typing with validated stored/API data.

## Expected Output

Deliver the requested implementation, fix, migration or source-grounded explanation.
Keep changes aligned with existing architecture; do not introduce a new global store,
middleware stack or dependency merely to mirror an official example.

## Verification and Completion

Consumers must observe the intended updates without lost sibling data, unstable
snapshots or leaked listeners. Persistence must survive the relevant reload and
handle the selected invalid/old-data policy. Documentation-only skill changes require
resource validation and loading checks rather than an application build.

## Failure and Recovery

- Stale UI: check mutation, selector identity/equality, getState in render and store instance.
- Infinite render loop: check newly allocated selector outputs and fallback functions.
- Lost actions/fields: check replace:true, shallow nested merging and persisted merge.
- Missing data on startup: check async hydration/readiness, storage availability and errors.
- Cross-record leakage: check singleton ownership, dynamic registry keys and disposal.
- Type mismatch: check curried generics, StateCreator mutators and middleware order.
- Source conflict: inspect installed source/types; [sources](references/sources.md)
  records known discrepancies instead of treating every example as a current contract.

## Examples

- “Persist editor preferences”: define a small store, selected serialized fields,
  migration and hydration policy; verify reload and corrupt-data behavior.
- “Two tabs share the wrong draft”: inspect scoped vanilla factories, key reuse,
  provider lifetime and subscriptions; verify independent instances and reset.
- “Change a button color”: unnecessary unless the change affects shared-state behavior.
