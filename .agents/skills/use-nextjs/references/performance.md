# Observability and Performance

Sources: [analytics](https://nextjs.org/docs/app/guides/analytics),
[instrumentation](https://nextjs.org/docs/app/guides/instrumentation),
[bundling](https://nextjs.org/docs/app/guides/package-bundling),
[memory](https://nextjs.org/docs/app/guides/memory-usage).

## Measure before changing architecture

1. Reproduce with the relevant production output/runtime and a defined route/action.
2. Separate build latency, server time, network transfer, browser render, and interaction.
3. Collect a baseline using available tools; keep environment and inputs comparable.
4. Change the measured cause, then compare the same scenario and watch for regressions.

Use Web Vitals such as LCP, INP, and CLS for user-visible effects. `useReportWebVitals`
belongs in client instrumentation; keep callbacks stable where documented and avoid
duplicate reporting. Analytics services are optional; verify installation and consent
requirements already selected by the application rather than adding a provider implicitly.

## Instrumentation

`instrumentation.ts` provides server startup/instrumentation hooks; use supported
runtime guards for Node-specific imports. Current error hooks and OpenTelemetry
integration require exact signature review. `instrumentation-client.ts` runs early
client instrumentation; keep it lightweight to avoid slowing startup.
Static desktop output has no Next.js server lifecycle to instrument at runtime.

Correlate request/route errors with server logs/digests where available. Do not include
tokens, cookie values, or full protected payloads in telemetry. Scope source maps
and trace collection to the actual debugging need.

## Typical optimizations

- Reduce client module boundaries and large eager imports before adding memoization.
- Parallelize independent reads; avoid server → own HTTP handler waterfalls.
- Use properly sized images/fonts and stable layout dimensions.
- Put independent slow content below useful Suspense boundaries on hosted routes.
- Measure prefetch transfer/latency; tune specific links/stages rather than disabling
  all prefetch because request counts increased.
- Analyze client/server bundles with tooling compatible with the selected bundler.
  Turbopack analysis and Webpack's optional analyzer plugin use different workflows.
- Cache CI compiler artifacts with appropriate lockfile/source/tool-version keys;
  build caching is separate from application data caching.

For memory/build issues inspect bundle growth, expensive plugins, workers, source
maps, and the installed memory guide before increasing heap limits. Use current
Turbopack trace instructions and development diagnostics rather than obsolete paths.
Fast Refresh may preserve state during development; confirm behavior with a clean
navigation when state preservation masks the bug.
