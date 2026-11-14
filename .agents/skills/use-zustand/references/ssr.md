# SSR, Next.js, and Static Tauri Deployment

Sources: [Next.js](https://zustand.docs.pmnd.rs/learn/guides/nextjs),
[SSR and hydration](https://zustand.docs.pmnd.rs/learn/guides/ssr-and-hydration),
[Initialize from props](https://zustand.docs.pmnd.rs/learn/guides/initialize-state-with-props).

## Server rendering principles

A module singleton on a server is shared across requests. Create request-scoped stores
with explicit initial data rather than mutating a global store for each visitor.
React Server Components should not read/write a global Zustand store or use its hooks.
Pass serializable initial data to an appropriate Client Component/provider.

The server snapshot and first client render must agree. Time, randomness, browser
storage, media queries and environment-only branches can produce mismatches. Initialize
from the same data and restore browser/native preferences at a deliberate post-render
lifecycle. React's external-store server snapshot uses getInitialState in the current
implementation; do not mutate the captured initial snapshot.

## Provider lifetime and framework integration

Create a stable vanilla instance in a provider via a lazy initializer or guarded ref.
Use useStore(api, selector) in client descendants. Place the provider where lifetime
belongs: shared layout for retained state, route/keyed boundary for independent state.
Props are initial seeds unless explicit synchronization is implemented.

Next.js manages rendering/hydration; don't add manual hydrateRoot or an Express server
because the generic SSR example uses them. Load use-nextjs and the installed framework
docs before editing application code. The upstream Next.js guide is marked for revision;
its caching prose is not an authorization to share mutable user state across requests.
Likewise, tutorial notes about removing tsconfig comments are not a universal TS rule.

## This repository

Next.js statically exports HTML into Tauri. There is no per-request Next.js runtime
server, but build-time prerendering and client hydration still require deterministic
initial content and safe browser-global access. Client Components can be prerendered;
'use client' doesn't make module evaluation browser-only.

Use client stores for UI state and the actual Tauri/native or approved remote boundary
for persistence. Runtime Next.js routes/Server Actions are unavailable here. Load
use-tauri2 for native adapters, capabilities and IPC changes. Each WebView/window has
its own JavaScript store instance; synchronization needs explicit native/events/storage
coordination, not a shared module import.

For persist, consider skipHydration and a controlled client restoration phase when
needed for parity. Don't hide a mismatch with suppressHydrationWarning while continuing
to read inconsistent state. Verify prerender/build behavior, first client UI, route
navigation, reload and native startup relevant to the feature.
