# Static Export and This Tauri Starter

Source: [static exports](https://nextjs.org/docs/app/guides/static-exports).
Project-specific guidance below comes from root architecture rules and configuration,
not from a claim that the Next.js documentation defines Tauri behavior.

## Current contract

The project sets `output: 'export'` and `images.unoptimized: true`. `npm run build`
produces `out/`, which Tauri embeds. There is no bundled Node.js/Next.js server.
Server Components run at build time; Client Components can prerender then hydrate.
Neither name by itself determines whether a feature works in the desktop runtime.

| Feature | Export compatibility |
| --- | --- |
| Build-time Server Components and data | Supported when inputs exist at build time. |
| Interactive Client Components | Supported; browser/native access must wait for runtime. |
| Dynamic path segments | Enumerate with generateStaticParams; no runtime path generation. |
| Request cookies/headers, SSR, Draft Mode | Require a server; unavailable in the bundle. |
| Server Actions, runtime API endpoints | Unavailable. |
| ISR/on-demand server revalidation | Unavailable; rebuild or refresh client/native data instead. |
| Proxy, Next server redirects/rewrites/headers | Unavailable; hosting/native behavior is separate. |
| Default image optimizer | Unavailable; use the existing unoptimized setting. |
| Intercepting routes | Unsupported by static export. |
| Static GET artifacts | Supported when explicitly prerendered as documented below. |

## Export a static resource

For this project's previous-cache-model configuration, a deterministic GET can
generate a file during build:

```ts
// app/status.json/route.ts
export const dynamic = 'force-static'

export function GET() {
  return Response.json({ status: 'ready' })
}
```

It produces static `status.json`; it cannot inspect request identity, accept writes,
or serve live data. Do not confuse it with a runtime API. Cache Components has
different controls; read its compatibility before changing flags.

## Desktop UI workflow

1. Keep static structure in existing pages/layouts; isolate interactive client UI.
2. Call browser APIs in effects/events and Tauri APIs only when its runtime exists.
   Browser preview must not fail just because native capabilities are absent.
3. Read runtime data through the chosen client/native boundary, with pending/error
   feedback. Do not call `/api` expecting an embedded server to answer.
4. Enumerate build-time paths. For arbitrary runtime identifiers, prefer an already
   emitted route with client state/query handling rather than an unknown export path.
5. Keep assets reachable under actual hosting/base-path semantics. Trailing slash,
   route-file resolution, and deep-link support need runtime verification.
6. Run build then type-check as required; inspect `out/` and test direct loads,
   client navigation, missing paths, assets, and reload in the intended runtime.

An HTML shell with Suspense is not sufficient if it still needs server completion.
`ensureStatic = 'shell'` does not guarantee that the whole app can be exported.
Changing to SSR/Actions/ISR is an architectural change, not an export-error workaround.

For packaging/native changes follow root verification rules. Report web export,
native development startup, and release bundling as distinct verification results.
