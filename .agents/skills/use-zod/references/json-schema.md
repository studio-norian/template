# JSON Schema Export and Import

Source: [JSON Schema](https://zod.dev/json-schema),
[4.6 keyword support](https://zod.dev/blog/zod-4-6#fromjsonschema).

## Export workflow

Use z.toJSONSchema(schema, options). The default describes parsed output and targets
draft 2020-12. Choose the consumer's actual dialect; supported targets also include
draft-7, draft-4 and OpenAPI 3.0 in the consulted docs. A schema document is not itself
a runtime validator; validate with a compatible consumer when interoperability matters.

| Option | Decision |
| --- | --- |
| io | output (default) versus input; critical for defaults, coercion and pipes. |
| target | JSON Schema/OpenAPI dialect supported by the actual consumer. |
| metadata | Registry supplying annotations; globalRegistry by default. |
| unrepresentable | Throw (default) or any; any deliberately loses constraints. |
| cycles | Refs by default; throw if recursive references are forbidden. |
| reused | Inline by default or refs for reused schema identities. |
| override | Customize generated nodes using the documented callback/context. |

Strings/formats, numeric bounds, objects, arrays, unions and nullability have documented
mappings. File schemas map to the relevant media/content representation; the consumer
still needs real upload handling. Plain z.object output normally uses additionalProperties:
false because extra keys are stripped; input mode differs. Strict/loose/catchall affect
the generated key policy. Inspect defaults/required together instead of assuming input
and output documents are interchangeable.

Types such as bigint, symbol, Date, Map/Set, arbitrary custom validation and transforms
cannot be represented faithfully by standard JSON Schema. The source lists unsupported
types; use an explicit wire schema or a deliberate override instead of pretending any
retains the validation contract. Type-preserving overwrite is more introspectable than
arbitrary transforms, but its runtime effect still needs consumer awareness.

## References and metadata

Use schema IDs/registries for reusable definitions and multi-schema exports. The
registry overload emits a schema collection; configure URI generation when documents
reference external IDs. Recursive refs, reused refs and metadata IDs are related but
distinct. Check resolution in the actual downstream validator or generator.

Metadata is copied to output and can override generated constraints: misleading
minimum/type/format annotations can silently misdescribe the runtime schema. Review
the output after applying overrides and annotations, especially in public API contracts.

4.6 fixes check folding: chained numeric bounds, repeated multipleOf and conflicting
string lengths now combine as conjunctions instead of losing constraints according
to order. Earlier runtime parsing could be correct while the exported schema was
too permissive. Regenerate and compare documents when upgrading affected contracts.

## Import (experimental)

z.fromJSONSchema converts supported JSON Schema into Zod. It is experimental and does
not promise perfect round-trip equivalence or support for every vocabulary/dialect.
Check reference resolution, unsupported keywords, coercion expectations and error paths.
Do not assume a prior ignored keyword suddenly remains ignored after an upgrade.

Zod 4.6 adds enforcement of minProperties, maxProperties, uniqueItems, contains,
minContains and maxContains. Payloads accepted under earlier versions may now fail.
Test representative accepted/rejected cases in both the original validator and imported
Zod schema. Arbitrary executable refinements/transforms cannot be recovered from a
JSON Schema document. Keep the authoritative source of each contract explicit.
