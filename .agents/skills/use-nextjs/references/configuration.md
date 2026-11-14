# Configuration, CLI, and Bundlers

Sources: [configuration](https://nextjs.org/docs/app/api-reference/config),
[Next CLI](https://nextjs.org/docs/app/api-reference/cli/next),
[Turbopack](https://nextjs.org/docs/app/api-reference/turbopack).

## Change configuration deliberately

1. Inspect the effective `next.config.*`, including plugin wrappers and phase logic.
2. Find the exact installed option documentation/type; check default, stability,
   runtime, and incompatible options before editing.
3. Change the smallest relevant option, preserve plugin composition, and restart
   the affected process. Validate development and production if behavior differs.
4. Review build diagnostics; do not suppress type or bundler errors to make checks green.

Use `NextConfig` typing in TypeScript configuration. The config executes outside
ordinary client components; do not assume browser globals or all app transforms work there.
Keep version-sensitive experimental options explicit and only when needed.

## Option families

| Family | Examples / decisions |
| --- | --- |
| Output/routing | output, basePath, assetPrefix, trailingSlash, redirects, rewrites, headers. |
| Cache/rendering | cacheComponents, partialPrefetching, cacheLife, cacheHandlers, cacheHandler, staleTimes. |
| Assets/styles | images, sassOptions, cssChunking, inlineCss, crossOrigin. |
| Packages | transpilePackages, serverExternalPackages, optimizePackageImports. |
| Build/runtime | distDir, deploymentId, generateBuildId, adapterPath, source maps. |
| Type/React | typedRoutes, typescript, useTypeScriptCli, reactStrictMode, reactCompiler. |
| Development | allowedDevOrigins, logging, devIndicators, agentRules, agentFeedback. |
| Bundler | turbopack options/rules/aliases, webpack hook and plugins. |

This table routes research; it does not prescribe enabling these flags. Config
`cacheHandler` (previous cache infrastructure) and `cacheHandlers` (directive stores)
are distinct APIs. Server routing options do not acquire runtime support in an export.

## Bundlers and compiler

Next.js 16 uses Turbopack for dev/build by default. A custom Webpack config may
require explicit `--webpack` or a deliberate migration; Webpack hooks do not configure
Turbopack. Check loader/plugin support and aliases against the selected bundler.
Turbopack filesystem cache, memory, chunking, lazy compilation, and PostCSS settings
are version-sensitive: diagnose before tuning them.

The Next compiler and React Compiler have different jobs. SWC-based transforms do
not imply automatic React memoization is enabled. React Compiler support has its
own configuration/dependency constraints; do not enable it as an unrelated upgrade step.
Custom Babel configuration can affect compiler behavior and build costs.

## Commands and generated types

Use project scripts and installed CLI help. `next dev` uses development artifacts;
`next build` produces production artifacts; `next typegen` creates route declarations;
`next info` gathers environment diagnostics. Avoid invoking download-capable `npx`
commands as though they were guaranteed installed tools.

Do not use removed `next lint`, `next export`, `serverRuntimeConfig`, or
`publicRuntimeConfig`. Build no longer runs lint automatically. Keep TypeScript
errors visible and run an independently configured linter only when one exists.
