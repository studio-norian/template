# Dynamic and Nested Field Arrays

Sources: [useFieldArray](https://react-hook-form.com/docs/usefieldarray),
[FieldArray](https://react-hook-form.com/docs/usefieldarray/fieldarray).

## Ownership and identity

Use one useFieldArray per array name under the owning form control. v7 supports
object rows (`{ items: [{ title: '' }] }`), not flat primitive arrays. Dynamic hook
names are not generally supported; use stable component boundaries for nested arrays
and consult installed types when composing indexed paths.

Render rows using field.id as the React key in v7, never the index. In v8 beta the
generated identifier is field.key. Index belongs in the registered path, while the
generated identifier preserves React row identity through reorder operations.

fields describes row structure/default data plus generated keys; it is not a live
subscription to every keystroke. For current values use useWatch/getValues. A domain
id can be shadowed in v7 fields by the generated id, while submitted values retain
the domain id. A custom keyName is possible in v7 but removed in v8; don't persist
generated render keys as backend record identity.

```tsx
const { fields, append, remove } = useFieldArray({ control, name: 'items' })

// Inside the form's JSX; defaults include items: [{ title: '' }].
{fields.map((field, index) => (
  <div key={field.id}>
    <label htmlFor={`title-${field.id}`}>Item title</label>
    <input id={`title-${field.id}`} {...register(`items.${index}.title` as const)} />
    <button type="button" onClick={() => remove(index)}>Remove item</button>
  </div>
))}
<button type="button" onClick={() => append({ title: '' })}>Add item</button>
```

This fragment assumes typed methods from one form and v7. Add the applicable row
validation/error UI; it illustrates identity and mutation, not a complete application.

## Mutation choice

- append/prepend/insert add complete row objects, not `{}` or partial rows. Their
  focus options can choose a field/index or suppress automatic focus.
- remove(index/indices) removes selected rows; no argument removes all.
- swap exchanges positions; move relocates a row.
- update(index, fullRow) remounts the affected row. Use setValue on a leaf for edits
  that should preserve local UI/focus.
- replace replaces the array; expect row remount/lifetime effects.

Avoid stacking actions that rely on stale indices/state in the same handler. Don't
mutate fields directly. For asynchronously loaded data use values or reset, not a
new defaultValues object that RHF ignores after initialization.

Avoid shouldUnregister:true for array rows/reordering; unmount/remount can lose
values. Built-in array rules produce errors.<name>.root; schema errors follow the
resolver's structure. Recent hook-level disabled disables mutations/subscriptions
and marks fields, but doesn't automatically disable every rendered input.

FieldArray (v7.81+) offers the same behavior through render; keep render pure. Use
it or extracted components for conditionally rendered/nested arrays without breaking
the Rules of Hooks. Test add/remove/reorder, row errors, domain IDs, focus, reset,
and the actual submitted array, including empty-array behavior.
