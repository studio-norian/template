# Images, Fonts, Scripts, and Lazy Loading

Sources: [Image](https://nextjs.org/docs/app/api-reference/components/image),
[Font](https://nextjs.org/docs/app/api-reference/components/font),
[scripts](https://nextjs.org/docs/app/guides/scripts),
[lazy loading](https://nextjs.org/docs/app/guides/lazy-loading).

## Images

Use meaningful `alt` text (empty for decorative images), appropriate dimensions or
`fill`, and `sizes` describing the real responsive layout. A fill image needs an
appropriately positioned/sized parent. Reserve aspect ratio to avoid layout shifts.
Static imports can provide intrinsic dimensions; remote URLs need explicit sizing.

Configure narrow `remotePatterns`/`localPatterns` where optimization requires them.
Next.js 16 changes include allowed qualities, local query-string patterns, redirect
limits, and local-IP restrictions. Check the installed API rather than bypassing
restrictions when an optimizer request returns 400. Prefer current preload/loading
guidance to deprecated props; preload only genuine critical imagery.

Default image optimization requires a server. Static export needs an external
compatible custom loader or unoptimized delivery; this starter selects unoptimized
images. A custom loader constructs URLs for an actual image service, not a local
optimizer that appears automatically. Do not introduce an image service implicitly.

## Fonts

`next/font/google` fetches font resources during build; restricted/offline builds
can fail even if development previously worked. `next/font/local` uses available
local files. Configure weight/style/subsets and fallback behavior deliberately;
apply the returned class/variable at the intended scope. Avoid duplicate font
instances across components and verify layout shift and missing glyph behavior.

## Scripts and third parties

Use `next/script` strategies based on timing: essential early scripts, after-interactive
scripts, or low-priority idle scripts. Read router/support constraints for worker
strategies. Inline scripts need stable IDs where documented. Event callbacks require
client context; mounting in a layout affects whether/how often a script loads.

Analytics and `@next/third-parties` are optional integrations, not built-in activated
services. Verify provider configuration, CSP, route-change tracking, and actual
network cost before adding them. Do not place side-effectful tracking in rendering.

## Lazy components and media

Use dynamic imports for expensive optional UI/libraries. Declare supported
`next/dynamic` imports at module scope with statically discoverable paths.
`ssr: false` is for a Client Component boundary; it is not supported directly as a
Server Component escape hatch. Provide a stable accessible fallback.

For video, balance preload, poster, controls, captions, and source sizes; avoid
autoplay assumptions. Pause media/subscriptions when retained pages become hidden.
Verify network requests and layout stability on direct load and client navigation.
