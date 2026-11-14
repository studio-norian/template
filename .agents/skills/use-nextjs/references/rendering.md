# Rendering and Server/Client Boundaries

Sources: [components](https://nextjs.org/docs/app/getting-started/server-and-client-components),
[boundary](https://nextjs.org/docs/app/guides/server-and-client-boundary),
[streaming](https://nextjs.org/docs/app/guides/streaming).

## Distinguish three questions

1. **Where does a module run?** Server Component, client bundle, or both via imports.
2. **When is output produced?** Build, server request, prefetch, or browser render.
3. **What is retained?** Render-pass deduplication, server cached result, route output,
   or browser router/data state. Component type alone does not answer all three.

App pages/layouts are Server Components by default. Add `'use client'` before imports
at an interactive entry point requiring state, effects, event handlers, or browser APIs.
Its imports enter the client module graph; avoid placing it on the entire root layout
for a small interactive control. A client directive does not mean “never prerender.”

Server Components produce an RSC payload; initial HTML also includes prerendered
Client Components. Hydration attaches interactivity. Browser globals and Tauri calls
must not run at module scope or during prerender; put them in runtime effects/events.
Keep initial server/client markup deterministic, then load browser-specific state.

## Compose deliberately

- Pass React-serializable props across the boundary. Ordinary functions, class
  instances, or secrets are not appropriate client props; Server Function references
  follow a separate supported mechanism on server deployments.
- Render server content in a Server Component and pass it as children/slots through
  client wrappers. Do not import a server-only database module into a client file.
- Put context providers in Client Components and as deep as their consumers permit.
- Wrap client-only third-party components at a narrow boundary; inspect dependencies
  before adding browser polyfills for server modules.
- Use `server-only`/`client-only` guards where appropriate to detect import mistakes.

## Streaming and runtime

`loading.tsx` and Suspense provide meaningful fallback UI. Place independent slow
work below boundaries to avoid blocking unrelated content. Suspense does not turn
pure synchronous work into request-time work, and does not provide a server runtime
to static exports. Cache Components splits cached/static shells from runtime holes;
the previous model makes more route-level static/dynamic decisions.

Node runtime supports Node APIs; Edge has a restricted API surface and current
deprecation/runtime constraints. Check the exact target version and provider before
selecting it. Proxy currently uses Node and cannot be assigned an Edge runtime.

In this repository Server Components may execute during build. The emitted desktop
application contains HTML/assets/RSC output, not a persistent Server Component server.
Read [static export](static-export.md) before selecting any request-time recipe.
