# API Lookup and Advanced Features

Sources: [App API](https://nextjs.org/docs/app/api-reference),
[Pages API](https://nextjs.org/docs/pages/api-reference),
[App index](https://nextjs.org/docs/llms.txt),
[Pages index](https://nextjs.org/docs/pages/llms.txt).

Use this catalog to find the exact reference, not as a substitute for signatures.
Read the installed page and type declarations for the target API before use. Confirm
import module, server/client context, async values, version history, flags, runtime,
serialization, side effects, and export compatibility. When docs conflict, inspect
the installed implementation/types and report the discrepancy rather than guessing.

## Components and directives

| Family | APIs | Operational reference |
| --- | --- | --- |
| Component boundary | use client, use server | [Rendering](rendering.md), [actions](forms-and-actions.md) |
| Cache directives | use cache, use cache: private, use cache: remote | [Cache Components](cache-components.md) |
| Navigation/form | Link, Form | [Navigation](navigation.md), [forms](forms-and-actions.md) |
| Asset loading | Image, Font loaders, Script | [Assets](assets.md) |
| Pages head/legacy image | Head, Image (Legacy) | [Pages](pages-router.md) |

## Functions and hooks

| Family | APIs | Operational reference |
| --- | --- | --- |
| Request/runtime | cookies, headers, connection, draftMode, NextRequest, NextResponse, userAgent | [HTTP](http-and-proxy.md), [security](security.md) |
| Cache | fetch extensions, cacheLife, cacheTag, revalidatePath, revalidateTag, updateTag, refresh, unstable_cache, unstable_noStore | [Cache Components](cache-components.md), [previous model](caching-previous.md) |
| Render/prefetch stages | io, prefetch, navigation, next/root-params | [Rendering](rendering.md), [navigation](navigation.md); read each exact API before use |
| Navigation hooks | useRouter, usePathname, useSearchParams, useParams, useSelectedLayoutSegment(s), useLinkStatus | [Navigation](navigation.md) |
| Error/control flow | catchError, notFound, redirect, permanentRedirect, forbidden, unauthorized, unstable_rethrow | [Errors](errors.md) |
| Static generation | generateStaticParams | [Routing](routing.md), [static export](static-export.md) |
| Metadata | generateMetadata, generateViewport, generateImageMetadata, generateSitemaps, ImageResponse | [Metadata](metadata-and-content.md) |
| Effects/instrumentation | after, useReportWebVitals, useServerInsertedHTML, useOffline | [Performance](performance.md), [styling](styling.md), [forms](forms-and-actions.md) |
| Pages data | getInitialProps, getStaticProps, getStaticPaths, getServerSideProps | [Pages](pages-router.md) |

Do not infer behavior from a name. In particular, `after` has response-lifecycle and
deployment constraints; it does not promise a durable job queue. `io`, root-params,
offline APIs, private/remote caches, and authorization interrupts have specialized
contracts; follow their linked index entry and installed documentation before coding.

## Files, configuration, and platform APIs

File conventions include pages/layouts/templates/loading/errors/not-found, parallel
defaults and intercepting routes, route groups, private/src/public folders, Proxy,
instrumentation/server-client instrumentation, MDX components, metadata files,
and unauthorized/forbidden boundaries. See [routing](routing.md) and topic references.

Route segment controls include `dynamicParams`, `ensureStatic`, `instant`, `prefetch`,
`runtime`, `maxDuration`, and deprecated region controls; previous-model options
live in the previous-cache guide. Check effective cache flags before using them.

The full config catalog includes niche compiler/cache/memory/agent/adapter options
that should be loaded individually from the official index. See [configuration](configuration.md).
CLI, Edge Runtime, Turbopack, and adapter output/routing/runtime contracts have their
own reference sections. See [deployment](deployment.md) for adapter workflows.

An API appearing in the documentation index means it can be researched, not that
it is stable in every version or usable in this project's static output mode.
