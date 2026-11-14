# Scoped Stores, Props, and Dynamic Instances

Sources: [Initialize with props](https://zustand.docs.pmnd.rs/learn/guides/initialize-state-with-props),
[useStore examples](https://zustand.docs.pmnd.rs/reference/hooks/use-store).

Use a vanilla factory and React context when two instances need independent state,
when initialization depends on props, or when server request data must not enter a
global singleton. Context distributes a stable store object; useStore subscribes to
its selected state. Passing the changing whole state through context defeats this model.

```tsx
'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'
import { useStore } from 'zustand'
import { createStore } from 'zustand/vanilla'

type Counter = { count: number; increment: () => void }
const createCounter = (count: number) => createStore<Counter>()((set) => ({
  count,
  increment: () => set((s) => ({ count: s.count + 1 })),
}))
type CounterStore = ReturnType<typeof createCounter>
const CounterContext = createContext<CounterStore | null>(null)

export function CounterProvider({ initialCount, children }: {
  initialCount: number; children: ReactNode
}) {
  const [store] = useState(() => createCounter(initialCount))
  return <CounterContext.Provider value={store}>{children}</CounterContext.Provider>
}

export function useCounterValue<T>(selector: (state: Counter) => T): T {
  const store = useContext(CounterContext)
  if (!store) throw new Error('CounterProvider is required')
  return useStore(store, selector)
}
```

The lazy initializer preserves the instance through committed rerenders; it must
remain safe to evaluate again during development render checks. Avoid external subscriptions,
native calls and writes while creating the store. Effects/services own those resources.

## Changing props and routes

initialCount is a seed, not a controlled value that automatically follows later prop
changes. Decide whether a new record should remount a keyed provider, reset through
an explicit action, or merge selected updates. Don't run an unconditional sync effect
that overwrites user edits whenever a parent rerenders.

Provider position defines lifetime. A shared layout retains state across child route
navigation; a page/keyed provider can reset on navigation. Do not place providers
globally merely to avoid passing a store where isolation is required.

## Dynamic registries

The hook guide demonstrates a Map keyed by tab ID to create/retrieve vanilla stores.
Scope that registry to the application/request/subtree that owns it. Reusing an ID
reuses state; removing a tab needs a deliberate retain-or-dispose policy. Delete
obsolete entries and dispose subscriptions/DevTools/native listeners to avoid retaining
closed documents forever. A module-level registry on a server is shared across requests.
Use the same patterns with traditional equality hooks only when custom equality is needed.
