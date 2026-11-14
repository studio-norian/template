# Route Handlers, HTTP, and Proxy

Sources: [handlers](https://nextjs.org/docs/app/getting-started/route-handlers),
[Proxy](https://nextjs.org/docs/app/api-reference/file-conventions/proxy),
[backend for frontend](https://nextjs.org/docs/app/guides/backend-for-frontend).

## Route Handlers

Create `app/.../route.ts` with named HTTP method exports such as `GET`, `POST`,
`PUT`, `PATCH`, `DELETE`, `HEAD`, and `OPTIONS`. Use Web Request/Response APIs or
NextRequest/NextResponse extensions. A route cannot simultaneously have a page
and a handler at the same URL. Handlers do not render through page layouts.

```ts
export async function GET() {
  return Response.json({ status: 'ok' })
}
```

This example describes the handler shape; prerender/cache behavior depends on flags.
Without Cache Components, GET handlers are not cached by default; explicitly opt
into static generation where needed. With Cache Components, eligible deterministic
GET output can prerender; runtime reads prevent it. Put `'use cache'` in an extracted
helper, not directly inside the Route Handler body. Other HTTP methods are not cached
merely because an adjacent GET is cached.

Await promised route-context params. Parse `request.json()`/`formData()` once, validate
input, and return intentional status codes/content types. For webhooks verify the
provider's signature over the required raw bytes before parsing. For uploads check
platform body limits and storage persistence; a serverless filesystem is not a database.

## Request/response details

Use `request.nextUrl` and request cookies where applicable; `cookies()` and `headers()`
from Next's request APIs are asynchronous. Cookie writes belong to supported response
contexts (Actions/handlers), not arbitrary Server Component rendering after streaming.
Set CORS intentionally for cross-origin clients; CORS is not authentication. Streaming
requires a runtime/host that preserves streaming; set headers/status before bytes flush.

## Proxy and routing controls

`proxy.ts` replaces the deprecated middleware convention in current Next.js. It runs
before route completion and can redirect, rewrite, modify headers, or respond. Use
static analyzable matchers and inspect execution order with configured redirects,
rewrites, filesystem routes, and dynamic routes. Test excluded assets and prefetched URLs.

Proxy currently uses Node; do not rename Edge middleware without checking its runtime
requirements. Keep checks lightweight and perform definitive authorization at the data
boundary. Rewrites preserve the visible URL; redirects change it. `NextResponse.next`
continues routing; forwarding request headers is different from sending them to the client.
Do not echo confidential request headers into a response.

## Static export boundary

Runtime handlers, Proxy, server redirects/rewrites/headers, and request-cookie logic
need a server. A deterministic GET may instead emit a static file during build
when explicitly configured as required by the export guide. It is then an artifact,
not a runtime API. See [static export](static-export.md) for the supported recipe.
