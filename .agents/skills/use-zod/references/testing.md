# Verification and Troubleshooting

Sources: [Parsing](https://zod.dev/basics), [API](https://zod.dev/api),
[compilation](https://zod.dev/compile). The workflow below synthesizes these contracts.

Use the project's existing tooling and verification rules. Do not add a test runner
for documentation or a low-impact cosmetic change. For schema behavior, select tests
that verify the consumer's contract rather than duplicating every schema method.

## Relevant boundary matrix

- Valid minimal and complete inputs; exact parsed output, not only success:true.
- Absent, explicit undefined, null, empty text and whitespace.
- Unknown keys under the selected strip/reject/preserve policy.
- Numeric boundaries, NaN/infinity, Unicode code points, dates/precision and enum keys.
- Nested and root issues, union branches, cross-field prerequisites and async failures.
- Input mutation/identity assumptions for object, instance, readonly and transform.
- Codec encode/decode canonical round trips and invalid inputs in both directions.
- JSON Schema producer/consumer agreement and unsupported keyword handling.
- Compiled/uncompiled output parity, callback purity and CSP fallback when applicable.

Check TypeScript input and output contracts separately from runtime behavior. A
toZod equality check or satisfies annotation does not prove minimum length/range rules.
For error tests prefer stable code/path/domain messages to entire localized snapshots
unless exact localization is the requirement. Await async operations explicitly.

## Diagnostic map

| Symptom | Inspect |
| --- | --- |
| Data valid but consumer fails | Original input used instead of parsed result; transforms/stripping/defaults ignored. |
| 'false' becomes true / empty becomes 0 | JavaScript coercion; use explicit string syntax/stringbool. |
| Default bypasses trim or bounds | default short-circuits; consider prefault with an input-typed fallback. |
| Extra keys disappear | Default z.object strip policy. |
| Refinement doesn't run | Invalid base type/non-continuable issue; when prerequisites; async API. |
| safeParse throws | User callback exception, async in sync path, intersection merge conflict, unsupported inverse transform. |
| Wrong form field error | Issue path, nested array tree, resolver compatibility and input/output contract. |
| Metadata missing | Ignored returned schema or derived instance after registration. |
| Recursive crash/leak | Installed version, Mini memoizer, graph depth, 4.5 regression, JSON serialization. |
| No compilation improvement | Unsupported subtree, derivation after compile, async/backward path or mostly invalid inputs. |
| Different error locale | Global configuration and 4.6 lazy result.error access timing. |
| JSON Schema too permissive | Unsupported representation, any override, metadata overwrite or older importer keywords. |
| Type incompatibility | Root v3/v4 imports, Classic/Mini adapter, erased generics or raw input versus output. |

Reproduce the narrow behavior using the actual installed version. Report which checks
ran and what they establish. A browser parse does not prove Tauri IPC/persistence,
and documentation review does not prove every website example compiles locally.
