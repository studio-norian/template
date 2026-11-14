# Ecosystem and Integration Selection

Source: [Third-party libraries](https://zustand.docs.pmnd.rs/reference/integrations/third-party-libraries).

The directory lists community extensions, explicitly not official recommendations.
Check current maintenance, version/peer compatibility, runtime assumptions and
middleware typing before adopting one. This skill routes the catalog by task; it
does not reproduce every external library's API or guarantee compatibility.

| Need | Catalog examples / selection questions |
| --- | --- |
| Generated selectors/store factories | auto-zustand-selectors-hook, @davstack/store, zustand-x; do they preserve scopes and mutators? |
| Computed values | derive-zustand, zustand-computed, zustand-getters; can a pure selector suffice, and how are dependencies tracked? |
| Modular/context state | zustand-slices, zustand-context, zustand-di, zustand-utils, namespaces; is lifetime explicit? |
| Undo/history | zundo; what fields enter history, how are actions/persistence excluded? |
| Async/query helpers | leo-query, leiten-zustand, zustand-async-slice; is the existing query cache a better owner? |
| Forms | zustand-forms, zustorm; avoid competing with the app's existing form state owner. |
| Collaboration/synchronization | Liveblocks, Yjs adapters, shared-zustand, persist-and-sync, Broadcast/postMessage helpers; define conflict/order and cleanup. |
| URL/storage | hash/querystring helpers, multi/interval persistence, MMKV adapters; validate wire data and hydration behavior. |
| Native/desktop | zubridge and Expo DevTools integrations; inspect platform support and native setup separately. |
| Other frameworks | Vue/Solid/Angular/Lit adapters; use their actual subscription/disposal contract. |
| Diagnostics/state machines | DevTools bridges, Zukeeper/Zusty, XState/RxJS integrations; account for runtime and instrumentation costs. |

The comparison, selector generation and immutable-update guides link additional
libraries such as optics-ts and Ramda. Those examples aren't core dependencies.

## Project-specific boundaries

For React Hook Form, let RHF own live field state by default; use Zustand for a
deliberately shared draft/wizard workflow if needed. Decide when a draft snapshot
is restored, submitted, versioned or discarded; don't mirror every keystroke in two
stores with circular subscriptions. Load use-react-hook-form for form lifecycle work.

For Zod, validate external/persisted data at the chosen boundary. A TypeScript store
interface doesn't perform runtime validation. Load use-zod for actual schemas and
transform/input-output questions.

Zustand is not a backend cache, native database or automatic cross-window message bus.
Use the app's existing native/remote/query boundary and define which side is authoritative.
In Tauri, browser imports don't share memory between WebViews. A bridge is a separate
integration decision requiring its own runtime checks; load use-tauri2 for native edits.

Document a selected adapter's version and behavioral contract when implementing it,
and test cleanup, failure, hydration and serialization. Don't install catalog packages
solely to make the state stack appear more complete.
