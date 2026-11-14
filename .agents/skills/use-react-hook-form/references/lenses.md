# Type-safe Lenses for Nested Components

Source: [useLens](https://react-hook-form.com/docs/uselens).

useLens belongs to the separate @hookform/lenses package, not the react-hook-form
core import. Check approved dependencies, package version, peer compatibility and
the actual exports before adding it. Prefer simple typed name/control props when
they already solve the composition problem.

## Operations

| Operation | Use |
| --- | --- |
| useLens({ control }, dependencies?) | Create a cached root lens; dependency changes rebuild the cache. |
| focus(path) | Type-checked focus into nested data, including indexed array paths. |
| interop() | Obtain the name/control contract for RHF hooks/components. |
| interop(callback) | Consume that contract through a callback. |
| reflect | Reshape the lens view for shared components without manually rebuilding field paths. |
| map(fields, callback) | Map array structure into row lenses with field-array identity. |
| narrow | Type-level union narrowing backed by external runtime checks. |
| assert | Type assertion on the current lens; it does not validate data at runtime. |
| defined | Exclude null/undefined at the type level after checking the value. |
| cast | Unsafe type escape; it neither parses nor validates the underlying value. |

Pass a focused Lens<T> to reusable sections, then connect a leaf with
`useController(lens.focus('name').interop())` or Controller. Check the actual current
value before narrowing discriminated unions; types cannot establish runtime presence.
Do not interpret the guide's “runtime assertion” wording as runtime schema validation.

## Arrays and reflected structures

Use the enhanced useFieldArray from `@hookform/lenses/rhf` where the lens guide calls
for it. Pass its fields to lens.map and retain the version-appropriate generated key.
Array reflect uses a single-item template describing the mapped shape, not a new
array of copied values. Reflect's proxy creates focused lenses on access; combining
external lenses introduces dependencies that must stay valid for the component lifetime.

Keep the same form ownership/reset/error rules as ordinary RHF. Lenses don't remove
the need for complete row defaults, registration, conditional schema validation or
subscription cleanup. Test field paths, array reorder, optional/union branches and
interoperability with the exact RHF/lenses versions. Avoid casts that merely hide
an incompatible component contract.
