# Middleware Selection and Composition

Sources: [Reference](https://zustand.docs.pmnd.rs/reference),
[Advanced TypeScript](https://zustand.docs.pmnd.rs/learn/guides/advanced-typescript#using-middlewares),
[Slices](https://zustand.docs.pmnd.rs/learn/guides/slices-pattern#adding-middlewares).

Middleware wraps a state creator, receiving/forwarding set, get and api. It can alter
updates, initialization or the exposed API. Select only what the requested behavior needs.

| Need | Middleware / detailed reference |
| --- | --- |
| Durable selected state | persist: [persistence](persist.md), [hydration](hydration.md), [storage](storage.md). |
| Redux DevTools timeline | devtools: [DevTools](devtools.md). |
| Draft-style immutable edits | immer: [Immer](immer.md). |
| Reducer/dispatch model | redux: [reducers](reducers.md). |
| Inferred initial data plus actions | combine: [reducers](reducers.md). |
| External selected subscriptions | subscribeWithSelector: [subscriptions](subscriptions.md). |

## Deliberate order

Use direct composition for inference, e.g. create<State>()(devtools(persist(creator,
options), devtoolsOptions)). Add Immer only if used; devtools(immer(...)) preserves
the documented DevTools type behavior better than reversing them. The recommendation
is not evidence every conceivable stack is interchangeable: check runtime initialization,
external setState, reset, persistence writes and action labels in the actual composition.

Apply middleware once around the final combined slices. Adding persist/devtools to
every slice can duplicate side effects or overwrite API extensions. Middleware is
not a component and must not call React hooks from a state creator.

## External APIs and third-party wrappers

Changing the set argument does not inherently replace api.setState; a middleware
must do that explicitly if desired. Built-ins differ in what they wrap. The inspected
persist implementation wraps both and saves after updates; don't generalize a README
caveat about custom middleware into “external setState always bypasses persist.”

Keep exported store types rich enough to retain persist/devtools/dispatch/selector
subscribe members. Check extra peer dependencies and supported versions before importing
a third-party wrapper. New lifecycle behavior requires a matching cleanup path.

Verify composition at its boundary: an action update, an external API update, a
reset, and rehydration when applicable. Do not introduce a standard six-middleware
stack into every store or hide type failures behind broad assertions.
