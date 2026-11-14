# Compilation, Memory, and Performance

Sources: [Compilation](https://zod.dev/compile),
[compiler announcement](https://zod.dev/blog/introducing-z-compile),
[memory changes](https://zod.dev/blog/reducing-memory-footprint),
[4.6](https://zod.dev/blog/zod-4-6).

## Measure before selecting an optimization

Measure schema construction, valid/invalid input ratios, parse versus boolean-only
validation, issue rendering, async callbacks, bundle size and target runtime. Website
benchmarks describe specific fixtures/engines, not guaranteed app-wide speedups.
Reusing stable schemas avoids unnecessary allocation; do not cache request-dependent
validation context globally.

4.5 method memoization lazily binds methods through prototype getters and caches them
on first access, greatly reducing per-schema retained memory. Avoid depending on
Object.keys/getOwnPropertyNames to discover all schema methods. 4.6 fixes a recursive
parse memory-retention regression; check patch version before diagnosing old leaks.

## Explicit compilation (4.5+)

z.compile(schema) generates a synchronous fast path using new Function. It returns a
schema with the same public contract; invalid data falls back to the standard parser
for full issues. Compile the final derived schema: extending/wrapping after compilation
does not automatically compile every new derivative. Compilation has construction and
bundle cost; choose genuinely hot paths.

Unsupported features include async refinements/transforms/checks, XOR, recursion,
coercion, custom when and callback catch. Supported containers can retain compiled
outer structure with unsupported children on the standard parser. An unsupported
union member, callback catch or async subtree can force whole-schema fallback.
Encoding and async parsing always use the standard parser. Use strict:true to detect
refusal via ZodCompileAsyncError/ZodCompileUnsupportedError rather than silently
assuming a speedup. Check current docs for version-specific support.

Invalid fallback can execute refinements/transforms twice. Keep callbacks pure and
do not rely on invocation count for side effects. Benchmark failure cases as well as
success, including whether the caller reads lazy error messages.

## Global mode and CSP

`import 'zod/compile'` enables lazy auto-compilation for schemas defined afterward.
It is application-level configuration; reusable libraries should not impose it on
their consumers. Import order matters. z.config({ jitless:true }) disables global
compilation; explicit z.compile still attempts code generation and falls back if the
environment refuses it. The compiler adds bundle weight even with Mini.

Do not weaken a Tauri/browser CSP simply to enable the optimization. Measure the
standard parser or consider a compatible build-time parser integration instead.

## External parser hook (4.6+)

z.withParser(schema, parser) attaches a parser generated elsewhere, allowing integration
without runtime new Function. The callback must return fully parsed output matching
the schema's complete semantics, or z.INVALID to request standard fallback. It is
not a boolean predicate hook. Defaults, stripping, transforms, checks and cloning
semantics must match; the API cannot prove a supplied implementation is correct.
Compare valid/invalid outputs and errors before adopting a generated fast path.
