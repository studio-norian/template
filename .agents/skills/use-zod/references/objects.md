# Objects, Composition, and Missing Values

Source: [Objects](https://zod.dev/api?id=objects),
[optionals](https://zod.dev/api?id=optionals),
[4.5 additions](https://zod.dev/blog/zod-4-5).

## Explicit key policy

| Constructor/method | Extra keys |
| --- | --- |
| z.object(shape) | Stripped from parsed output by default. |
| z.strictObject(shape) | Rejected with unrecognized-key issues. |
| z.looseObject(shape) | Preserved. |
| .catchall(schema) | Validated/parsed by the supplied schema. |

Every object field is required unless its input semantics permit absence. In current
versions any/unknown keys are required at runtime (4.4+); an older migration example
may describe types without this newer runtime enforcement. Test missing separately
from an explicitly undefined own property.

optional accepts undefined; nullable accepts null; nullish accepts either. None accepts
empty string unless the underlying schema does. .unwrap retrieves the wrapped schema.
Exact optionality distinguishes an absent key from an explicit undefined value; use
the installed exactOptional/exactPartial API where this distinction is required.
Enable compatible TypeScript settings but remember compiler flags don't validate data.

## Composition

- .shape accesses field schemas; .keyof creates an enum of keys.
- .extend adds or overwrites fields. It can change types and throws for refined
  objects; .safeExtend enforces assignability and preserves refinements.
- Object spread into a new object/strictObject/looseObject makes the new key policy
  visible and can reduce TypeScript work compared with long extension chains.
  Spreading .shape does not automatically carry the old object's refinements.
- .pick/.omit select fields; .partial makes selected/all fields optional; .required
  removes optionality. Derived schemas must still express valid cross-field rules.
- Prefer composition over intersection when the result needs object methods.

## Partial updates

.partial is shallow. .exactPartial (4.5+) makes fields absent-or-valid while rejecting
explicit undefined for schemas that don't independently admit it. z.deepPartial(schema)
(4.5+) recurses through supported objects, containers and wrappers; it degrades
discriminated unions to ordinary unions and throws on objects carrying refinements.
It is not the removed Zod 3 object .deepPartial() method.

Neither partial operation defines an application's patch protocol: specify merge,
null/reset, array replacement/deletion and omitted-key behavior separately. Revalidate
the fully merged domain object if cross-field invariants depend on unchanged fields.

Declared symbol keys are supported from 4.5; inspect key enumeration/JSON export
behavior before using them in a wire contract. Symbols do not survive normal JSON.
Test extra keys, absent/undefined/null and defaults together: defaulted fields inside
optional object fields can appear in output in v4 even when input omitted them.
