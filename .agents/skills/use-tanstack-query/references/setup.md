# QueryClient, Lifetime and Defaults

Sources: [quick start](https://tanstack.com/query/latest/docs/framework/react/quick-start),
[important defaults](https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults),
[QueryClient](https://tanstack.com/query/latest/docs/reference/QueryClient).

Create a stable QueryClient for the application scope and provide it through
QueryClientProvider. Don't construct it on every render. Isolate clients for tests
and server requests; avoid a server-global cache leaking between users. If initial
render can suspend, follow the official Suspense client-creation pattern so React
does not discard the only client before a boundary commits.

For a non-suspending client provider, a lazy useState initializer is suitable:

```tsx
'use client';
import { useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

export function DataProvider({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient({
    defaultOptions: { queries: { staleTime: 30_000 } },
  }));
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
```

Thirty seconds is an example policy, not a universal recommendation. Use per-query
settings when data freshness differs. Keep global callbacks and defaults intentional.

## Freshness is not retention

- staleTime defaults to zero: cached data is immediately stale, not immediately removed.
- Stale queries normally refetch on mount, focus and reconnect. Refetch intervals
  are independent of staleTime. Focus/reconnect triggers are not persistence.
- Inactive cache entries normally have five-minute gcTime in the browser. It controls
  retention after observers leave, not how long active data stays fresh.
- Infinity staleTime still permits invalidation-driven refetch. Current docs also
  expose `'static'`, which blocks invalidation-triggered refetch and “always” triggers;
  confirm installed support and use only for genuinely invariant data.
- Client queries retry three times by default; mutation retries default to zero.
  Server defaults can differ. Customize retry for permanent errors and costly native work.
- Structural sharing assumes JSON-compatible values. Date/Map/class instances need
  deliberate normalization or sharing behavior if referential stability matters.

Devtools help inspect keys, observers, data age and fetching. Add only the compatible
official package when useful, keep development wiring scoped, and do not substitute
a devtools screenshot for verification of the actual data operation.
