# Authentication, Data Boundaries, and Environment

Sources: [authentication](https://nextjs.org/docs/app/guides/authentication),
[data security](https://nextjs.org/docs/app/guides/data-security),
[environment](https://nextjs.org/docs/app/guides/environment-variables),
[CSP](https://nextjs.org/docs/app/guides/content-security-policy).

## Authentication and authorization

Reuse the selected auth/session system. Authentication establishes identity;
authorization decides whether that identity may perform the requested operation.
Centralize definitive checks near protected reads/writes in a server data-access
layer on hosted apps, or the appropriate native/remote boundary for desktop apps.

Layouts and client hidden UI do not protect all entry points. Check Actions and
handlers individually; pass minimal data-transfer objects to the UI. Proxy may do
optimistic redirects, but it is not a substitute for data-layer checks. Do not bake
protected per-user information into static files and expect a client guard to hide it.

Use session expiry/rotation and cookie properties appropriate to the chosen system:
HttpOnly, Secure, SameSite, path, and lifetime. Verify logout, expiry, direct endpoint
access, and account switching. With Cache Components, read the dedicated auth guide
and include identity in cache boundaries deliberately. Cached output must not leak
across sessions or survive logout as visible authenticated UI.

## Server/client exposure

Server-only module code may remain private, but its rendered output and props sent
to the browser are public. Avoid serializing whole database records. `server-only`
guards help catch incorrect imports; experimental taint facilities are additional
checks, not a replacement for explicit minimal data boundaries.

Treat Action arguments, URL values, FormData, webhook payloads, and remote content
as untrusted input. Validate at the receiving boundary and encode content for its
destination. Do not execute untrusted MDX or render unsanitized arbitrary HTML.

## Environment variables

`.env*` files live at the application root even with `src/`. Load precedence is
process environment → `.env.$NODE_ENV.local` → `.env.local` (except test) →
`.env.$NODE_ENV` → `.env`. `@next/env` can load the same conventions for tooling
outside the framework. Follow repository handling of local values and examples.

`NEXT_PUBLIC_` values are inlined into browser bundles at build time and are not
secrets. Values provided through `next.config`'s `env` are also bundled; lack of a
public prefix there does not make them private. Dynamic property lookup does not
provide normal public-variable inlining. A packaged static app cannot read a new
server environment after distribution; runtime configuration needs an explicit
native/remote/public mechanism appropriate to the product.

## CSP

For a requested CSP, inventory actual scripts, styles, fonts, connections, and images.
Nonce-per-request examples require request-time rendering and are unsuitable for
unchanging static HTML. Choose a compatible host/native policy and verify resource
loading with production assets. CSS-in-JS, inline bootstrap scripts, development
tooling, and third-party scripts need deliberate treatment. Do not weaken CSP broadly
to hide one blocked resource or copy server nonce Proxy code into this static starter.
