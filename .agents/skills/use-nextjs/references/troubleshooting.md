# Troubleshooting Workflow

Sources: [debugging](https://nextjs.org/docs/app/guides/debugging),
[local development](https://nextjs.org/docs/app/guides/local-development),
[building](https://nextjs.org/docs/app/guides/building),
[AI agents](https://nextjs.org/docs/app/guides/ai-agents).

Capture the exact error, affected route, reproduction, installed version, config flags,
and runtime first. Inspect both terminal and browser errors. Find the matching
installed guide or linked official error explanation before editing unrelated config.

| Symptom | Investigate and resolve |
| --- | --- |
| window/localStorage/native API undefined | Prerender/module-scope access; move to effects/events and runtime guards. |
| Hydration mismatch | Invalid HTML, dates/randomness, locale/timezone, browser-only initial branches, external DOM changes. Make initial output consistent. |
| Missing Suspense around query/runtime data | Isolate the consumer and add a meaningful boundary; keep the actual output-mode constraint. |
| Export needs dynamic rendering | Trace cookies, headers, server search params, Actions, unknown paths, or request handlers; use a supported data boundary. |
| Dynamic route missing from out | Inspect generateStaticParams values and export settings; no server fallback is available. |
| Stale result after mutation | Trace client query cache, router cache, server data/output, CDN, and source; invalidate the right layer. |
| Async params/cookies type error | Use current async APIs and regenerate route types; do not cast away promised values. |
| Server module in client bundle | Trace imports from use-client entry points; separate data access instead of aliasing Node modules to empty files. |
| Unknown config/removed command | Match version-specific config and CLI; inspect plugins introducing obsolete options. |
| Build fails but dev succeeds | Production prerender, missing boundaries, environment, dynamic routes, and bundler differences. |
| Asset/deep-link 404 after packaging | Check emitted files, basePath/trailingSlash, host resolution, and desktop runtime behavior. |
| Error retry doesn't reload data | Verify retry versus reset and actual cache/runtime availability. |
| Hidden duplicate elements in tests | Activity-preserved pages; use visibility-aware selectors. |

For request-time caching failures reproduce with a production server only if the
application supports that output. For exports inspect and serve the static artifacts
with available tooling or use the configured desktop application. Do not infer static
compatibility from a development server that has extra capabilities.

Inspect active process ownership before resolving a port/lock conflict; never delete
locks or terminate unrelated processes as a blind first step. Clear generated cache
only after identifying stale artifacts as a plausible cause and preserving diagnostics.

Next.js agent docs and optional MCP can expose running-app diagnostics. Use only
available configured tools and read their guide; this skill does not assume an MCP
connection or authorize installing one. Error reports, external issue publication,
and agent-driven upgrades are separate requested actions, not automatic debugging steps.

After a fix repeat the minimal reproduction, required build/type checks, and the
affected direct/navigation/runtime scenarios. Report the root cause and any remaining
limitation rather than declaring all failures resolved because the overlay disappeared.
