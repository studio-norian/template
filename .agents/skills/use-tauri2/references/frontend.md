# Frontend Integration

Sources: [frontend overview](https://v2.tauri.app/start/frontend/),
[Next.js](https://v2.tauri.app/start/frontend/nextjs/).

Tauri displays frontend assets in a system WebView. It does not automatically embed
a Node.js server or framework SSR runtime. `build.devUrl` points to the development
server; `build.frontendDist` points to the production output, relative to the config
file for local paths. The frontend build must produce the directory actually configured.

## Existing Next.js starter

- `next.config.ts`: static `output: 'export'` with unoptimized images.
- `frontendDist: '../out'`, `devUrl: 'http://127.0.0.1:3000'`.
- `beforeDevCommand: 'npm run dev'`, `beforeBuildCommand: 'npm run build'`.
- Client Components handle interaction; browser/native access belongs in effects
  or events after runtime detection, not module evaluation or prerendering.
- Use the installed `@tauri-apps/api/core` runtime detection API where appropriate;
  do not depend on undocumented private globals. Browser preview needs useful fallback.
- Runtime API routes, Actions, SSR, ISR, and server image optimization are unavailable.
  Use existing native commands or an explicitly chosen remote data boundary.

The Tauri Next.js guide labels its example as Next.js 14.2.3. For this project's
Next.js 16 APIs consult bundled Next.js docs and `use-nextjs`; retain the valid
static-export integration principle without copying outdated framework details.

## Other documented frontends

| Framework/build system | Integration task |
| --- | --- |
| Vite | Match dev port/strict port, target browser/WebView support, and dist output; exclude native build files from frontend watch loops. |
| SvelteKit | Select static output/fallback strategy and ensure runtime-only APIs do not execute during prerender. |
| Nuxt | Generate static/client-compatible assets; do not point frontendDist at a server-only output. |
| Qwik | Use its supported static adapter and verify emitted routes/assets. |
| Leptos | Use the documented client/WASM integration and appropriate target/toolchain. |
| Trunk | Match serve/build commands, WASM assets, and output directory. |

Open the corresponding guide in [sources](sources.md) before modifying one of these
integrations. Do not replace the frontend framework as part of a native feature.

## Runtime verification

Test the packaged app without the dev server: startup URL, deep routes, reload,
fonts/assets, relative paths, CSP and IPC. Browser fetch uses WebView origin/CORS
rules; the native HTTP plugin is a different transport with its own permission scope.
On mobile, localhost refers to the device, not automatically the development computer;
configure reachable development URLs according to the mobile guide when targeting it.
