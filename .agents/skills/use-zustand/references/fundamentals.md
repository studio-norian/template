# Fundamentals and First Store

Sources: [Introduction](https://zustand.docs.pmnd.rs/learn/getting-started/introduction),
[Comparison](https://zustand.docs.pmnd.rs/learn/getting-started/comparison),
[Learn](https://zustand.docs.pmnd.rs/learn).

Zustand is an external store with a React hook interface and a standalone vanilla
API. Updates are explicit and immutable; React consumers subscribe through selectors.
A bound global hook needs no provider, but request-scoped, prop-initialized or independent
instances benefit from a vanilla factory and React context.

## Choose ownership first

Keep purely local interaction state local when sharing adds no value. Derive computed
values from canonical state. Don't duplicate a form library's field state or a server
query cache in Zustand without a clear synchronization contract. The Flux guide favors
one global store with slices; independent domain/document stores are also supported.
Neither pattern is an unconditional rule for every app.

The comparison page contrasts Zustand's immutable store/selectors with Redux's similar
model, Valtio's proxies/property tracking and Jotai/Recoil's atoms. Treat this as a
conceptual comparison, not a current maintenance or performance ranking of those tools.

## Imports and prerequisites

| Entry point | Use |
| --- | --- |
| zustand | Named create/useStore exports and React-facing types. |
| zustand/vanilla | createStore and framework-independent types. |
| zustand/react/shallow | useShallow hook. |
| zustand/shallow or zustand/vanilla/shallow | shallow comparator; choose available installed exports. |
| zustand/traditional | createWithEqualityFn/useStoreWithEqualityFn; requires use-sync-external-store. |
| zustand/middleware | persist/createJSONStorage, devtools, redux, combine, subscribeWithSelector. |
| zustand/middleware/immer | Immer adapter; requires immer as a direct dependency. |

v5 documents React 18+ and TypeScript 4.5+. Inspect the actual lockfile and peer ranges,
and follow project dependency rules. Resolve current installation from the root
manifest; storage adapters and optional middleware dependencies are separate choices.

```ts
import { create } from 'zustand'

type Counter = { count: number; increment: () => void }
export const useCounter = create<Counter>()((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
}))
```

In a Client Component select count and increment separately. This example is a shared
client-store pattern; use a factory/provider for request or instance isolation. Avoid
calling store hooks outside React components/custom hooks. Event handlers or native
callbacks can call `useCounter.getState().increment()` after creation.
