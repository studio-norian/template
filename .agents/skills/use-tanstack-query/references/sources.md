# Official Sources and Version Policy

Consulted 2026-11-13. Sources are the [React documentation](https://tanstack.com/query/latest/docs/framework/react/overview)
and [official repository](https://github.com/TanStack/query). Each topic links official
guides and API references. Directly reviewed: overview, important defaults and mutation
lifecycle, including current context arguments, persisted mutation defaults and scopes.

These authored guides target React's v5 API family. The live `latest` site can move;
match installed package-lock, API declarations and the version selector. Features such
as static staleTime and newer callback contexts are not assumed present in every minor.

Coverage includes keys/functions/options, observers/statuses, cache freshness/GC,
mutation reconciliation/optimism, pagination/infinite/dependent/parallel queries,
prefetch, cancellation/retries/network modes, persistence/offline mutations, rendering/
Suspense/SSR boundaries, native integration, migration and tests. Other framework adapters
and experimental streaming APIs need their own current API lookup before use.

The native/static application guidance is integration synthesis, not a universal
TanStack constraint. This skill neither installs Query nor configures persistence.
Refresh changed guides from the official site, verify types for the target version,
update this date/topic records, run check:agents and exercise affected runtime behavior.
