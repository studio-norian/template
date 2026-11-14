# Sources, Coverage, and Maintenance

Primary source: [Next.js documentation](https://nextjs.org/docs), maintained by
Vercel and Next.js contributors. Consulted 2026-11-13. The official App and Pages
indexes identify documentation version **16.4.6**, matching the installed framework
used while authoring. Live pages may evolve independently of this snapshot.

This skill is an original operational synthesis with short illustrative examples,
source links, and project-specific applicability notes. It does not reproduce every
page, option description, tutorial, or platform recipe, and does not claim endorsement.
Keep upstream attribution/license notices when copying upstream material in future edits.

## Discovery sources

- [App Router full index](https://nextjs.org/docs/llms.txt): getting started, guides,
  directives/components/files/functions/config/CLI/adapters, architecture, community.
- [Pages Router full index](https://nextjs.org/docs/pages/llms.txt): its separate
  getting-started, guides, routing/rendering/data, and API catalog. The App index
  alone does not enumerate the Pages track.
- The landing pages also advertise a semantic sitemap; its advertised endpoint
  returned HTTP 404 during verification. Use the two working indexes above instead.
- Installed `node_modules/next/dist/docs/`: version-matched guides, with numbered
  directories; resolve from the target application's installed package.
- [Documentation source](https://github.com/vercel/next.js/tree/canary/docs): upstream
  source/history; canary is not automatically the installed release contract.

## Getting-started coverage

| Official topic | Local reference |
| --- | --- |
| Installation, structure | [Setup](setup.md) |
| Layouts/pages, linking/navigation | [Routing](routing.md), [navigation](navigation.md) |
| Server/Client Components | [Rendering](rendering.md) |
| Fetching and mutating data | [Data](data-fetching.md), [forms/actions](forms-and-actions.md) |
| Caching and revalidating | [Cache Components](cache-components.md), [previous model](caching-previous.md) |
| Error handling | [Errors](errors.md) |
| CSS, images, fonts | [Styling](styling.md), [assets](assets.md) |
| Metadata/OG | [Metadata/content](metadata-and-content.md) |
| Route Handlers and Proxy | [HTTP](http-and-proxy.md) |
| Deploying and upgrading | [Deployment](deployment.md), [migration](migration.md) |

## Guide coverage by task family

Use the official index for each individual guide's canonical URL. Grouping here
provides a local entry point for every guide family, not a claim that each source
page has been independently reproduced or tested.

| Official guide family | Local treatment |
| --- | --- |
| AI coding agents, MCP, local development, building | [Setup](setup.md), [troubleshooting](troubleshooting.md) |
| Authentication, auth with Cache Components, data security, CSP, environment variables | [Security](security.md), [cache](cache-components.md) |
| Backend for frontend, redirecting, custom server | [HTTP](http-and-proxy.md), [deployment](deployment.md) |
| Client fetching, SWR, TanStack Query, SPAs | [Data](data-fetching.md), [static export](static-export.md) |
| Forms, Server Actions, interactive apps, offline support | [Forms/actions](forms-and-actions.md) |
| Previous caching, revalidation internals, ISR, ISR with Cache Components | [Previous model](caching-previous.md), [cache](cache-components.md) |
| Rendering philosophy, streaming, server/client boundary, public/static pages | [Rendering](rendering.md), [cache](cache-components.md) |
| Partial Prefetching adoption, instant navigation, prefetching, optimizing prefetch/static shell, keeping pages static | [Navigation](navigation.md), [cache](cache-components.md) |
| Preserving UI state, view transitions | [Navigation](navigation.md), [testing](testing.md) |
| CSS-in-JS, Sass, Tailwind v3, preventing flash, Pages PostCSS | [Styling](styling.md) |
| Images/fonts, scripts, third parties, videos, lazy loading | [Assets](assets.md) |
| MDX, JSON-LD, internationalization, Draft/Preview Mode | [Metadata/content](metadata-and-content.md), [Pages](pages-router.md) |
| Deployment platforms, self-hosting, static export, CDN caching, PPR platform guide | [Deployment](deployment.md), [static export](static-export.md) |
| Multi-tenant, multi-zones, PWAs | [Deployment](deployment.md), [security](security.md) |
| Analytics, instrumentation, OpenTelemetry, package bundling, memory, CI build cache | [Performance](performance.md) |
| Production checklist, Cypress/Jest/Playwright/Vitest | [Testing](testing.md) |
| Debugging | [Troubleshooting](troubleshooting.md) |
| App Router/CRA/Vite migration, Cache Components migration | [Migration](migration.md) |
| Upgrade with agent, codemods, version guides (including Pages 9–16) | [Migration](migration.md) |
| Pages Babel and other build customization | [Configuration](configuration.md) |

## API and remaining section coverage

| Official section | Local routing |
| --- | --- |
| App directives, components, functions | [API lookup](api-lookup.md) routes every API family to its topic. |
| File conventions and segment config | [Routing](routing.md), [API lookup](api-lookup.md), [cache](cache-components.md). |
| next.config options, TypeScript, ESLint, create-next-app/next CLI | [Configuration](configuration.md), [setup](setup.md). Exact option catalogs remain upstream. |
| Adapter configuration, creation, APIs, testing, routing, entrypoints, output types, immutable assets, PPR/runtime integration/use cases | [Deployment](deployment.md); follow the official adapter subpage for implementation details. |
| Edge Runtime and Turbopack | [Rendering](rendering.md), [configuration](configuration.md). |
| Pages routing, rendering, data fetching, error configuration | [Pages Router](pages-router.md). |
| Pages components/functions/files/config/CLI | [Pages Router](pages-router.md), [API lookup](api-lookup.md), [configuration](configuration.md). |
| Glossary | [Official glossary](https://nextjs.org/docs/app/glossary); local references explain the operational distinctions they use. |
| Architecture accessibility, Fast Refresh, compiler, supported browsers | [Testing](testing.md), [performance](performance.md), [configuration](configuration.md), [migration](migration.md). |
| Community contribution guide and Rspack integration | [Community](https://nextjs.org/docs/community); read before contribution or adopting its experimental integrations. |

Community contribution procedures and experimental alternative bundlers are linked
research routes, not prerequisites for building an application. Follow their current
guides if requested; do not open issues or change bundlers just to exercise this skill.

## Version-sensitive maintenance checklist

After a framework upgrade, compare both official indexes and installed docs; update
affected topic references and the root version context. Pay special attention to:

- Async request/metadata signatures and generated route types.
- Cache Components versus previous cache model, Partial Prefetching, lifetime defaults,
  static-stage guarantees, invalidation, and deployment cache coordination.
- Retry/reset boundaries, Activity state retention, and current router hooks.
- Stable/experimental/removed flags, Proxy runtime, and build bundler defaults.
- Image restrictions, browser requirements, export support, and adapter contracts.

Review one representative task through routing → exact API → deployment compatibility
→ verification. Ensure an unrelated task does not trigger the skill. Validate all
local links, source URLs where feasible, metadata, and runtime skill loading.
