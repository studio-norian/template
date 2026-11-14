# URL Hash and Query State

Sources: [Connect state with URL](https://zustand.docs.pmnd.rs/learn/guides/connect-to-state-with-url-hash),
[Custom persist storage](https://zustand.docs.pmnd.rs/reference/middlewares/persist#persisting-a-state-with-custom-storage).

Use URL state for shareable filters/navigation choices, with an explicit precedence
between URL, saved preferences and defaults. Persist's custom storage interface is
one approach, not a requirement to serialize the entire store into a query parameter.
Keep the representation compact, versioned where needed and compatible with the router.

## Correct string storage

When wrapping with createJSONStorage, StateStorage receives serialized strings:

```ts
const hashStorage: StateStorage = {
  getItem: (key) => new URLSearchParams(location.hash.slice(1)).get(key),
  setItem: (key, value) => {
    const params = new URLSearchParams(location.hash.slice(1))
    params.set(key, value)
    location.hash = params.toString()
  },
  removeItem: (key) => {
    const params = new URLSearchParams(location.hash.slice(1))
    params.delete(key)
    location.hash = params.toString()
  },
}
```

This browser-only fragment requires a StateStorage type import and a route where hash
ownership is available. It illustrates string/null semantics, not a complete routing
integration. Some source examples add extra JSON.parse/stringify layers or parse an
empty fallback; avoid copying those unchanged. JSON encoding belongs in one layer.

## History and inbound changes

location.hash can create history entries; location.search assignment navigates/reloads.
Choose history.replaceState for replacing the current URL or pushState for intentional
navigation history, preserving unrelated path/query/hash data and router-managed state.
Use framework navigation APIs where they own the route; don't overwrite their history
state with null without checking integration requirements.

Writing URL state is only half the contract. To react to Back/Forward or external
changes, subscribe to the relevant router/popstate/hashchange events and parse or
rehydrate deliberately. pushState/replaceState don't themselves emit popstate. Prevent
feedback loops, clean up listeners and avoid rehydrating for unrelated parameters.

Treat URL data as unknown input: missing key→null/default; malformed JSON/unsupported
version→defined failure/fallback. Validate ranges/enums and limit the stored data to
what belongs in a shareable link. Preserve persist's state/version envelope if using
that serialization, and don't expose private drafts through URLs by accident.

Test link open, missing/malformed values, reload, edits, Back/Forward and coexistence
with routing. Tauri protocols/deep links are separate native integration concerns;
the browser hash example doesn't configure them automatically.
