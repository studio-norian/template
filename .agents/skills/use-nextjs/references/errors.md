# Errors and Recovery UI

Sources: [error handling](https://nextjs.org/docs/app/getting-started/error-handling),
[error convention](https://nextjs.org/docs/app/api-reference/file-conventions/error),
[catchError](https://nextjs.org/docs/app/api-reference/functions/catchError).

## Classify before handling

- Expected validation/domain failures: return structured state and render useful feedback.
- Missing resource: invoke `notFound()` in the supported route context and provide
  `not-found.tsx`; it is not the same as throwing a generic failure.
- Unexpected render failure: let the nearest appropriate error boundary contain it.
- Event/effect/async callback failure: handle it in that execution path; render
  boundaries do not automatically catch every asynchronous JavaScript error.

`error.tsx` is a Client Component. In the consulted 16.4.6 docs its props include
`error: unknown` and `retry: () => void`: retry re-fetches and re-renders children.
Narrow the error before reading properties. `reset()` instead clears boundary state
and re-renders without re-fetching; prefer retry for ordinary recovery. Recheck these
signatures for other versions. A segment boundary does
not catch its own layout's errors; place the boundary above the failing layout.
`global-error.tsx` replaces the root layout and must provide document markup.

Use local boundaries for independently recoverable UI. Current `catchError` offers
component-level error boundaries; read its exact API and server/client constraints
before adopting it. Preserve diagnostics without showing sensitive stack traces to
users. Production server errors may expose a digest rather than their full message.

## Framework control flow

`redirect`, `permanentRedirect`, and `notFound` use framework control flow. Avoid
swallowing them in a broad `catch`. When a catch is unavoidable, consult the installed
rethrow guidance, including the status of `unstable_rethrow`, rather than turning
all exceptions into the same error response.

`forbidden`, `unauthorized`, and their file conventions require the documented
configuration/version support and server context. They are not replacements for
authorization checks. Verify `authInterrupts` and runtime support before use.

## Verify recovery

Trigger the actual failure, inspect which boundary renders, retry after the underlying
cause is repaired, and confirm unrelated UI remains usable. Check direct load and
client navigation. For forms confirm field values and focus are useful after errors;
for client data ensure aborts/obsolete results do not show false failure notices.
For a static export, server recovery cannot fetch a newly rendered route from a
nonexistent server; use client/native recovery or rebuild depending on the data source.
