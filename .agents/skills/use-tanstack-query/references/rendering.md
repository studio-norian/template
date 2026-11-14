# Rendering, Suspense and Performance

Sources: [render optimizations](https://tanstack.com/query/latest/docs/framework/react/guides/render-optimizations),
[Suspense](https://tanstack.com/query/latest/docs/framework/react/guides/suspense),
[SSR/hydration](https://tanstack.com/query/latest/docs/framework/react/guides/ssr),
[advanced SSR](https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr).

Use select for observer-specific projections; it does not replace the underlying cached
record for other consumers. Give expensive selectors stable references. Throw validation
errors in queryFn/service rather than using select as an error-validation boundary.
The top-level hook result object is not referentially stable; data is stabilized when
structural sharing allows it. Avoid object-rest destructuring that defeats tracked
property optimization. Measure before adding manual memo layers.

## Loading models

Ordinary useQuery allows explicit pending/error/data UI and dependency disabling.
Suspense queries integrate with loading/error boundaries and guarantee data in their
supported success path, with different option availability (including enabled and
placeholder behavior). Use the dedicated hooks, not obsolete suspense flags copied
from older versions. Check cancellation limitations for Suspense in current docs.

Put reset/error boundaries at a meaningful task scope. Preserve existing content
through transitions where appropriate. Avoid request waterfalls by moving independent
reads/prefetch earlier or using the documented parallel query API.

## Hydration is environment-specific

For real SSR frameworks, use per-request QueryClients, explicit dehydration/hydration
and safe serialization; never share one server cache across users. Query cache
hydration is different from React DOM hydration and from storage restoration.

This project statically exports Next.js and embeds it in Tauri. There is no runtime
Next server to fetch private/native state. Build-time prefetch only works for data
actually available and appropriate at build time. Native requests must occur in a
mounted supported runtime. A client component can still prerender: don't start native
commands from module scope or an unguarded prerender query.

Read the installed Next docs/skill before changing provider placement or routing.
Do not copy Server Actions, runtime route handlers or request-cookie recipes from
advanced SSR guidance into this static starter.
