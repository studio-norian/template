# Deployment, Hosting, and Adapters

Sources: [deploying](https://nextjs.org/docs/app/getting-started/deploying),
[self-hosting](https://nextjs.org/docs/app/guides/self-hosting),
[platform capabilities](https://nextjs.org/docs/app/guides/deploying-to-platforms),
[adapters](https://nextjs.org/docs/app/api-reference/adapters).

## Select by capabilities

- Static hosting serves exported assets and client logic, without request-time Next APIs.
- A Node server build supports server rendering/handlers subject to runtime resources.
- Standalone output traces a deployable server subset; it is not a static export.
- Managed platforms/adapters map build output to their runtimes and caches. Verify
  streaming, ISR, image optimization, Actions, and PPR rather than assuming parity.
- A custom server is an advanced alternative with optimization/deployment tradeoffs;
  do not add one to solve an ordinary route or reverse-proxy requirement.

This project's deployment is [static Tauri embedding](static-export.md). The hosted
procedures below apply only to projects that select such a deployment.

## Hosted deployment workflow

1. Build with the resolved lockfile and intended public environment values.
2. Choose server or standalone output and verify required static/public assets are
   included. `next start` serves a compatible production build; standalone uses
   its emitted server entry and documented asset-copy/container layout.
3. Configure runtime secrets, port/binding, reverse proxy, body limits, streaming,
   timeout, and durable storage based on actual features.
4. Keep build/deployment identity consistent across instances and rolling versions.
   Review Action encryption/version-skew requirements when multiple instances serve one app.
5. Configure durable/shared caches and invalidation coordination where needed.
   Per-instance memory or ephemeral disks cannot guarantee shared ISR freshness.
6. Verify a fresh production process, direct/deep routes, static assets, mutations,
   errors, and the affected cache lifecycle before claiming deployment readiness.

CDNs must preserve relevant cache variation and distinguish HTML, RSC, and prefetch
responses. Do not cache private output as public or collapse keys without reading
the current CDN/PPR platform guides. Preserve framework cache headers unless the
deployment intentionally implements their documented equivalent.

## Larger topologies

Multi-zones split route ownership across independent apps, often with hard navigations
between zones and unique asset prefixes. Multi-tenant apps select tenant context;
validate host routing and isolate authorization/cache keys. `basePath` deploys under
a URL prefix; `assetPrefix` primarily handles framework static assets on a CDN and
is not an interchangeable routing prefix.

PWA/offline hosting requires an explicit service worker/manifest strategy, cache
versioning, and update recovery. It is not automatically provided by static export.
Avoid caching authenticated responses or indefinitely retaining obsolete application code.

## Adapter authoring

Use the current stable `adapterPath` API where supported, `NextAdapter` lifecycle
hooks (`modifyConfig`, `onBuildComplete`), output types, and routing metadata.
Read runtime integration, entrypoint invocation, `@next/routing`, immutable assets,
and PPR documentation before translating build artifacts into infrastructure.
Validate with the official compatibility harness and representative deployment
tests. Do not depend on undocumented `.next` internals when a public adapter contract exists.
