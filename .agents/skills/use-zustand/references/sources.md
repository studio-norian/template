# Sources, Attribution, and Coverage

Consulted: November 13, 2026. Primary source: [Zustand documentation](https://zustand.docs.pmnd.rs/),
maintained by pmndrs/Zustand contributors. Zustand's repository is MIT-licensed;
retain upstream copyright/license notices when redistributing original code. These
references are an original task-oriented synthesis, not a verbatim documentation mirror.
Linked community libraries retain their own documentation, licenses and contracts.

## Discovery and scope

- Requested entry: `https://zustand.docs.pmnd.rs/learn.html` returned HTTP 404 during
  consultation, although the site's navigation still links it.
- Working entry points: [Learn](https://zustand.docs.pmnd.rs/learn) and
  [Reference](https://zustand.docs.pmnd.rs/reference).
- [Official machine-readable inventory](https://zustand.docs.pmnd.rs/llms.txt)
  lists 41 English Learn/Reference documents.
- The inventory's `.md` URLs return Markdown; normal page URLs omit `.md`, and
  `learn/index.md` / `reference/index.md` correspond to `/learn` / `/reference`.
- [Repository documentation tree](https://github.com/pmndrs/zustand/tree/9fed2eb2f3af672da9f7bf694b996df3831fc207/docs)
  independently contains these 41 documents plus the landing page.

All listed documents are mapped below, including the tutorial, API/middleware references,
advanced integration guides and historical versions. External demos, every linked
community library manual, translations and historical GitHub discussions are not
reproduced. A coverage entry means operational synthesis and a route to the original
details, not a claim that every example was copied or executed locally.

The source paths in backticks are the exact inventory paths, resolving against
`https://zustand.docs.pmnd.rs`. Linked titles open human-readable canonical pages.

## Foundations and tutorial

| Official document / inventory path | Local reference and coverage |
| --- | --- |
| [Learn](https://zustand.docs.pmnd.rs/learn) — `/learn/index.md` | [Index](index.md), [fundamentals](fundamentals.md): learning paths and routing. |
| [Introduction](https://zustand.docs.pmnd.rs/learn/getting-started/introduction) — `/learn/getting-started/introduction.md` | [Fundamentals](fundamentals.md): installation decisions, first hook and consumers. |
| [Comparison](https://zustand.docs.pmnd.rs/learn/getting-started/comparison) — `/learn/getting-started/comparison.md` | [Fundamentals](fundamentals.md): Redux, Valtio, Jotai and Recoil state/rendering models. |
| [Tic-tac-toe](https://zustand.docs.pmnd.rs/learn/guides/tutorial-tic-tac-toe) — `/learn/guides/tutorial-tic-tac-toe.md` | [Tutorial](tutorial.md): board, shared state, turns, winner/draw, history, navigation and branching. |

## State and rendering guides

| Official document / inventory path | Local reference and coverage |
| --- | --- |
| [Updating state](https://zustand.docs.pmnd.rs/learn/guides/updating-state) — `/learn/guides/updating-state.md` | [Immutable updates](immutable.md): flat/nested updates, Immer, optics-ts and Ramda choices. |
| [No store actions](https://zustand.docs.pmnd.rs/learn/guides/practice-with-no-store-actions) — `/learn/guides/practice-with-no-store-actions.md` | [Actions](actions.md): colocated and external functions, instance targeting. |
| [Slices](https://zustand.docs.pmnd.rs/learn/guides/slices-pattern) — `/learn/guides/slices-pattern.md` | [Slices](slices.md): combining creators, cross-slice updates and middleware placement. |
| [Immutable state and merging](https://zustand.docs.pmnd.rs/learn/guides/immutable-state-and-merging) — `/learn/guides/immutable-state-and-merging.md` | [Immutable updates](immutable.md), [stores](stores.md): one-level merging and replacement. |
| [Map and Set](https://zustand.docs.pmnd.rs/learn/guides/maps-and-sets-usage) — `/learn/guides/maps-and-sets-usage.md` | [Immutable updates](immutable.md): reads, insert/delete/toggle/clear, identity and empty collection types. |
| [useShallow rerenders](https://zustand.docs.pmnd.rs/learn/guides/prevent-rerenders-with-use-shallow) — `/learn/guides/prevent-rerenders-with-use-shallow.md` | [Selectors](selectors.md), [equality](equality.md): computed output, Object.is and shallow stability. |
| [URL state](https://zustand.docs.pmnd.rs/learn/guides/connect-to-state-with-url-hash) — `/learn/guides/connect-to-state-with-url-hash.md` | [URL state](url.md): hash/query storage, URL/local precedence and shareable envelopes. |
| [Pre-React-18 events](https://zustand.docs.pmnd.rs/learn/guides/event-handler-in-pre-react-18) — `/learn/guides/event-handler-in-pre-react-18.md` | [Migration](migration.md): historical batching guidance and current atomicity distinction. |
| [Flux practice](https://zustand.docs.pmnd.rs/learn/guides/flux-inspired-practice) — `/learn/guides/flux-inspired-practice.md` | [Fundamentals](fundamentals.md), [actions](actions.md), [reducers](reducers.md): ownership and action/dispatch conventions. |
| [Reset](https://zustand.docs.pmnd.rs/learn/guides/how-to-reset-state) — `/learn/guides/how-to-reset-state.md` | [Reset](reset.md): initial snapshot, multi-store registry and disposal. |

## TypeScript, framework and quality guides

| Official document / inventory path | Local reference and coverage |
| --- | --- |
| [Beginner TypeScript](https://zustand.docs.pmnd.rs/learn/guides/beginner-typescript) — `/learn/guides/beginner-typescript.md` | [TypeScript](typescript.md), [actions](actions.md), [selectors](selectors.md): typed stores/actions, ExtractState, reset, inference, async and multiple stores. |
| [Advanced TypeScript](https://zustand.docs.pmnd.rs/learn/guides/advanced-typescript) — `/learn/guides/advanced-typescript.md` | [TypeScript](typescript.md), [middleware](middleware.md), [slices](slices.md): variance, currying, combine caveats, custom middleware/mutators, dynamic replace and bounded hooks. |
| [Generated selectors](https://zustand.docs.pmnd.rs/learn/guides/auto-generating-selectors) — `/learn/guides/auto-generating-selectors.md` | [Selectors](selectors.md): bound/vanilla helpers, hooks and generation limits. |
| [Next.js](https://zustand.docs.pmnd.rs/learn/guides/nextjs) — `/learn/guides/nextjs.md` | [SSR](ssr.md), [scoped stores](scoped-stores.md): request isolation, initial data, provider placement, Pages/App Router lifetimes. |
| [SSR and hydration](https://zustand.docs.pmnd.rs/learn/guides/ssr-and-hydration) — `/learn/guides/ssr-and-hydration.md` | [SSR](ssr.md): server markup, hydrateRoot concepts, deterministic snapshots and mismatch diagnosis. |
| [Initialize with props](https://zustand.docs.pmnd.rs/learn/guides/initialize-state-with-props) — `/learn/guides/initialize-state-with-props.md` | [Scoped stores](scoped-stores.md), [equality](equality.md): factories, context, typed custom hooks, shallow/custom selection. |
| [Testing](https://zustand.docs.pmnd.rs/learn/guides/testing) — `/learn/guides/testing.md` | [Testing](testing.md): Jest/Vitest setup/mocks, reset, RTL/RNTL, network mocks and direct store tests. |

## APIs and hooks

| Official document / inventory path | Local reference and coverage |
| --- | --- |
| [Reference](https://zustand.docs.pmnd.rs/reference) — `/reference/index.md` | [Index](index.md), [middleware](middleware.md): API navigation. |
| [create](https://zustand.docs.pmnd.rs/reference/apis/create) — `/reference/apis/create.md` | [Stores](stores.md), [immutable](immutable.md), [actions](actions.md), [subscriptions](subscriptions.md): creator, attached API, updates and mutation troubleshooting. |
| [createStore](https://zustand.docs.pmnd.rs/reference/apis/create-store) — `/reference/apis/create-store.md` | [Stores](stores.md), [subscriptions](subscriptions.md): vanilla API, primitive/object/array roots and external consumers. |
| [createWithEqualityFn](https://zustand.docs.pmnd.rs/reference/apis/create-with-equality-fn) — `/reference/apis/create-with-equality-fn.md` | [Equality](equality.md), [stores](stores.md): default/per-hook comparators, peers and normal update semantics. |
| [shallow](https://zustand.docs.pmnd.rs/reference/apis/shallow) — `/reference/apis/shallow.md` | [Equality](equality.md): primitives, objects, Sets, Maps, nested references and prototypes. |
| [useStore](https://zustand.docs.pmnd.rs/reference/hooks/use-store) — `/reference/hooks/use-store.md` | [Scoped stores](scoped-stores.md), [stores](stores.md): global/dynamic/scoped/dynamic-scoped stores and registries. |
| [useStoreWithEqualityFn](https://zustand.docs.pmnd.rs/reference/hooks/use-store-with-equality-fn) — `/reference/hooks/use-store-with-equality-fn.md` | [Equality](equality.md), [scoped stores](scoped-stores.md): matching vanilla scopes with custom comparison. |
| [useShallow](https://zustand.docs.pmnd.rs/reference/hooks/use-shallow) — `/reference/hooks/use-shallow.md` | [Selectors](selectors.md): stable composite output and maximum-update-depth diagnosis. |

## Middleware and integration references

| Official document / inventory path | Local reference and coverage |
| --- | --- |
| [persist](https://zustand.docs.pmnd.rs/reference/middlewares/persist) — `/reference/middlewares/persist.md` | [Persist](persist.md), [hydration](hydration.md), [storage](storage.md): options, partial/custom persistence, migration, nested merge and manual hydration. |
| [devtools](https://zustand.docs.pmnd.rs/reference/middlewares/devtools) — `/reference/middlewares/devtools.md` | [DevTools](devtools.md): options, slices, action names/filtering, multiple connections and cleanup. |
| [redux](https://zustand.docs.pmnd.rs/reference/middlewares/redux) — `/reference/middlewares/redux.md` | [Reducers](reducers.md): reducer contract, initial state and dispatch. |
| [immer](https://zustand.docs.pmnd.rs/reference/middlewares/immer) — `/reference/middlewares/immer.md` | [Immer](immer.md): dependency, creator wrapping and nested drafts. |
| [combine](https://zustand.docs.pmnd.rs/reference/middlewares/combine) — `/reference/middlewares/combine.md` | [Reducers](reducers.md), [TypeScript](typescript.md): inferred composition and replacement caveats. |
| [subscribeWithSelector](https://zustand.docs.pmnd.rs/reference/middlewares/subscribe-with-selector) — `/reference/middlewares/subscribe-with-selector.md` | [Subscriptions](subscriptions.md): granular external observers and lifecycle. |
| [Immer integration](https://zustand.docs.pmnd.rs/reference/integrations/immer-middleware) — `/reference/integrations/immer-middleware.md` | [Immer](immer.md): examples, draft rules, immerable classes and missed notifications. |
| [Persisting store data](https://zustand.docs.pmnd.rs/reference/integrations/persisting-store-data) — `/reference/integrations/persisting-store-data.md` | [Persist](persist.md), [hydration](hydration.md), [storage](storage.md), [SSR](ssr.md): complete options/API, JSON helper, async readiness, custom storage, storage events, rich values and Map/Set. |
| [Third-party libraries](https://zustand.docs.pmnd.rs/reference/integrations/third-party-libraries) — `/reference/integrations/third-party-libraries.md` | [Ecosystem](ecosystem.md): catalog grouped by purpose and integration decision workflow. |

## Migration and previous versions

| Official document / inventory path | Local reference and coverage |
| --- | --- |
| [Migrate to v5](https://zustand.docs.pmnd.rs/reference/migrations/migrating-to-v5) — `/reference/migrations/migrating-to-v5.md` | [Migration](migration.md): imports, requirements, custom equality, stable outputs, replace overloads and initial persistence changes. |
| [Migrate to v4](https://zustand.docs.pmnd.rs/reference/migrations/migrating-to-v4) — `/reference/migrations/migrating-to-v4.md` | [Migration](migration.md), [TypeScript](typescript.md): create/StateCreator/PartialState/useStore/bound/context types and every listed middleware migration. |
| [v3 context](https://zustand.docs.pmnd.rs/reference/previous-versions/zustand-v3-create-context) — `/reference/previous-versions/zustand-v3-create-context.md` | [Migration](migration.md), [scoped stores](scoped-stores.md): historical component/prop initialization and React-context replacement. |

## Source verification and known discrepancies

Inspected repository revision: `9fed2eb2f3af672da9f7bf694b996df3831fc207`.
These pinned sources supplement the live guides; they do not establish an application's
installed version. Read installed declarations/source before relying on newer behavior.

| Source | Clarification |
| --- | --- |
| [vanilla.ts](https://github.com/pmndrs/zustand/blob/9fed2eb2f3af672da9f7bf694b996df3831fc207/src/vanilla.ts) | Synchronous transitions, Object.is gate, root merge/replacement, initial snapshot and unsubscribe. |
| [react.ts](https://github.com/pmndrs/zustand/blob/9fed2eb2f3af672da9f7bf694b996df3831fc207/src/react.ts) | useSyncExternalStore and getInitialState server snapshot; bound hooks attach the API. |
| [react/shallow.ts](https://github.com/pmndrs/zustand/blob/9fed2eb2f3af672da9f7bf694b996df3831fc207/src/react/shallow.ts) | useShallow reuses shallow-equal output; it does not skip selector computation. |
| [vanilla/shallow.ts](https://github.com/pmndrs/zustand/blob/9fed2eb2f3af672da9f7bf694b996df3831fc207/src/vanilla/shallow.ts) | Prototype, iterable and entry semantics; not a universal deep comparator. |
| [persist.ts](https://github.com/pmndrs/zustand/blob/9fed2eb2f3af672da9f7bf694b996df3831fc207/src/middleware/persist.ts) | String/envelope interfaces, immediate guarded storage getter, error callbacks, original baseline, external setState wrapping and hydration-version guards. |
| [subscribeWithSelector.ts](https://github.com/pmndrs/zustand/blob/9fed2eb2f3af672da9f7bf694b996df3831fc207/src/middleware/subscribeWithSelector.ts) | Selector overload, equality, fireImmediately and identical initial previous/current slice. |
| [devtools.ts](https://github.com/pmndrs/zustand/blob/9fed2eb2f3af672da9f7bf694b996df3831fc207/src/middleware/devtools.ts) | Extension detection, type support, optional runtime instrumentation and version-sensitive naming/options. |
| [package.json](https://github.com/pmndrs/zustand/blob/9fed2eb2f3af672da9f7bf694b996df3831fc207/package.json) | Main-branch version 5.1.0, MIT license, exports and optional peer ranges; not a registry release claim. |

Important qualifications included in the relevant references:

- The persistence API page calls the storage getter lazy; inspected code invokes it
  immediately in try/catch. Integration type labels also confuse StateStorage with
  PersistStorage. Follow installed types/implementation.
- The beginner TypeScript page's typed JSON examples do not validate external data.
- Some useShallow teaching prose describes only extra renders, but v5 migration
  documents unstable-output loops. Stable output is a correctness requirement.
- Some URL examples parse absent empty strings or add another JSON layer. The local
  adapter example follows the string/null storage contract instead.
- Next.js guide revisions, historical tsconfig notes, test-module conventions and
  act imports are not framework-independent rules for every current project.
- Several official Troubleshooting sections are unfinished. Local diagnosis guidance
  is synthesis from documented contracts/source, not invented missing official text.

## Maintenance

Compare llms.txt's Markdown paths with the backtick inventory paths above; inspect
new/deleted routes and relevant source changes. Check canonical and Markdown URL
availability, topic routing, installed API compatibility and recorded discrepancies.
Update the consultation date/source revision when rechecking behavior. Run
`npm run check:agents` after changes.

Review a representative persistent-preferences workflow end to end, independent scoped
instances, and a non-state cosmetic request that should not trigger this skill.
Check explicit loading separately from file existence. Link/coverage validation is
not execution of every source example or a guarantee of all external integrations.
