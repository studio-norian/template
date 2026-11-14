# Collections, Files, JSON, and Recursion

Source: [Schema API](https://zod.dev/api),
[4.5 cycles](https://zod.dev/blog/zod-4-5), [4.6 fixes](https://zod.dev/blog/zod-4-6).

## Containers

| API | Contract |
| --- | --- |
| z.array(element) | Homogeneous arrays; min/max/length/nonempty constrain length. |
| z.tuple([...], rest?) | Positional fixed elements plus an optional rest element schema. |
| z.record(key, value) | Object dictionary; v4 requires both schemas. |
| z.partialRecord(key, value) | Optional entries rather than exhaustive enum keys. |
| z.looseRecord(key, value) | Passes through non-matching keys unchanged; matching entries are validated. |
| z.map(key, value) | JavaScript Map with parsed keys/values; min/max/size/nonempty checks. |
| z.set(value) | JavaScript Set with min/max/size checks. |
| z.file() | File instances with size and MIME constraints where File exists. |
| z.json() | JSON-compatible values; does not parse a JSON string. |

array.nonempty in v4 keeps the ordinary array type; use a tuple/rest model when the
TypeScript contract must guarantee a first element. Array paths use numeric indexes
in issues. Current tuples support partial/exactPartial/required for positional
optionality; check installed support and rest-element behavior before using them.
Validate duplicate/domain uniqueness explicitly when required; array is
not set. Maps/Sets need an explicit wire representation for JSON.

Enum/literal-key records are exhaustive in v4: all expected keys must be present,
unless input defaults supply them under supported current semantics. partialRecord
changes this. JavaScript object keys are strings or symbols; numeric record behavior
was revised in 4.5. Test numeric key conversion, enum coverage, extra keys and value
defaults with the installed version instead of applying older blanket advice.

File checks inspect metadata and declared MIME, not the actual contents' trustworthiness.
Handle availability during prerender and upload decoding separately. z.json accepts
parsed JSON values; wrap JSON.parse in a guarded transform/codec if input is text.
JSON cannot represent bigint, undefined, symbols, Map/Set or cyclic references.

## Recursive schemas

Use object getter properties for self/mutual recursion, or z.lazy where appropriate:

```ts
const Category = z.object({
  name: z.string(),
  get children() { return z.array(Category) },
})
```

Explicit getter return types may be necessary for TypeScript circular inference
errors; model the recursive input/output correctly when transforms are involved.
Do not solve inference by casting arbitrary data to the expected recursive type.

Schema recursion and cyclic input graphs are distinct. Classic supports cyclic input
parsing from 4.5; Mini needs explicit memoizer registration (see [Mini](mini.md)).
The 4.6 release fixes 4.5 recursive parse memory retention. Older guidance that all
cyclic inputs recurse forever is version-specific. Do not expect cyclic parsed data
to serialize as JSON. For untrusted unbounded structures, enforce the application's
size/depth constraints and test the actual runtime rather than assuming cycle support
also guarantees unlimited stack depth or cheap parsing.

Promise schemas are deprecated: await the promise, then parse its result. Async
validation is covered by parseAsync, not by wrapping every schema in z.promise.
