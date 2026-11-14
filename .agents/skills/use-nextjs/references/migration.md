# Upgrades and Migration

Sources: [version 16](https://nextjs.org/docs/app/guides/upgrading/version-16),
[codemods](https://nextjs.org/docs/app/guides/upgrading/codemods),
[App Router migration](https://nextjs.org/docs/app/guides/migrating/app-router-migration),
[Cache Components migration](https://nextjs.org/docs/app/guides/migrating-to-cache-components).

## Upgrade procedure

1. Record exact current/target versions, lockfile, deployment mode, plugins, and checks.
2. Read each relevant version guide, including minor-release history for features
   used by the project. Do not interpret a 16.0 example as the final 16.4 contract.
3. Apply the requested dependency/config migration with the existing package manager.
   Inspect codemod scope before running it and preserve unrelated user changes.
4. Review every transformed call site, unresolved comments, and temporary casts.
   Codemods do not prove semantic correctness or run every possible migration.
5. Verify install, types, build, configured lint/tests, and affected runtime scenarios.
6. Report changed versions and behavior separately from optional features not adopted.

Agent-upgrade CLIs and canary codemods can download tooling and make broad changes;
use them only as part of an actual requested upgrade. A link in the docs is not a
reason to upgrade or overwrite root agent instructions during routine application work.

## Next.js 16 checkpoints

- Request APIs and page/layout params/searchParams are async; remove synchronous
  compatibility patterns. Generate route types and inspect each function's signature.
- Turbopack is default for development/build; explicitly retain Webpack or migrate
  plugins/loaders/config rather than accidentally ignoring them.
- Middleware → Proxy changes runtime constraints; Edge middleware cannot be renamed
  blindly to Node-only Proxy.
- Use current cache signatures: revalidateTag takes a profile/options argument;
  updateTag is Action-only; cacheLife/cacheTag no longer need unstable prefixes.
- Check changed image policies and deprecated legacy image configuration/props.
- Parallel slots require defaults; test hard loads and soft navigation.
- `next lint`, runtime config, and AMP are removed; lint runs independently.
- Removed experimental PPR/dynamicIO/useCache flags do not imply automatic adoption
  of Cache Components. Current view transitions no longer use the old experimental flag.
- Recheck current error retry/reset APIs, state preservation, prefetch behavior,
  generated metadata async IDs, and browser-support requirements.

## Pages → App Router

Migrate incrementally with distinct URL ownership; do not define the same URL in
both routers. Move shared document structure to the root layout, providers to client
wrappers, and per-page metadata to App metadata APIs. Replace getStaticProps/
getServerSideProps with deliberate Server Component reads and rendering/cache choices;
replace getStaticPaths with generateStaticParams. Switch router hooks deliberately,
including query/ready/event behavior. Migrate APIs only when their boundary changes.

Layouts, errors, loading, streaming, and state retention are semantic changes, not
filename renames. Verify URLs, status codes, authentication, direct/reload navigation,
styles, and export/server output. Keep old pages working until their replacement passes.

## CRA, Vite, and caching migrations

For CRA/Vite, inventory entry HTML, router paths, environment prefixes, assets,
aliases, client-only libraries, service workers, and build/deployment scripts.
Follow the matching official guide and establish browser/prerender boundaries before
enabling server features. Existing SPA behavior can be retained with a deliberate
static/client setup; migrating frameworks does not require adding a backend.

For Cache Components, replace previous route-level dynamic/fetchCache/revalidate
assumptions with explicit cached scopes, lifetimes, and Suspense placement. Read
Partial Prefetching adoption and static-stage guarantees. Confirm export/runtime
compatibility before flipping flags; a green development route is insufficient.
