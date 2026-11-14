# Value Updates, Defaults, Reset, and Editing

Sources: [setValue](https://react-hook-form.com/docs/useform/setvalue),
[setValues](https://react-hook-form.com/docs/useform/setvalues),
[reset](https://react-hook-form.com/docs/useform/reset),
[resetField](https://react-hook-form.com/docs/useform/resetfield),
[resetDefaultValues](https://react-hook-form.com/docs/useform/resetdefaultvalues),
[editing saved data](https://react-hook-form.com/advanced-usage/editing-saved-data).

## Choose the operation

| Intent | Operation |
| --- | --- |
| Change one value, keep baseline | setValue(path, value, flags). |
| Change several values | setValues(patch/callback, flags), v7.74+. |
| Load another record / accept saved values | reset(fullData), or reactive values with explicit resetOptions. |
| Discard changes | reset() to the current default baseline. |
| Undo one registered field | resetField(name); defaultValue option can establish a new field baseline. |
| Advance saved baseline, preserve current typing | resetDefaultValues(savedSnapshot), v7.77+. |
| Replace an entire dynamic array | useFieldArray.replace. |

setValue does not validate or set dirty/touched flags by default. Specify shouldValidate,
shouldDirty, shouldTouch according to the action. Target a leaf path rather than
replacing a whole object accidentally. Avoid undefined, render-time writes and creating
missing array rows through an out-of-range path. Register before programmatic updates.

setValues batches multiple changes but shallow-merges top-level keys: replacing address
can lose address.street. Preserve siblings in its callback, or use a leaf setValue.
It does not establish defaults. Newer delayError opt-in works only with validation
and the configured display delay; check minor version.

## Reset flags are not interchangeable

- keepDirty preserves dirty state, not the user's field values.
- keepDirtyValues preserves changed values and updates other fields; subscribe to
  dirtyFields. It is not a merge/conflict-resolution algorithm for record switching.
- keepValues preserves all current values.
- keepDefaultValues retains the earlier baseline, affecting subsequent dirty comparison.
- keepErrors/keepTouched/keepIsSubmitted/keepIsSubmitSuccessful/keepSubmitCount and
  validity/validating/reference options preserve selected state; check installed support.

Use full consistent defaults for controlled inputs. Don't reset before subscriptions
are ready or on every render. For clearing submission history, reset after successful
submission state settles in an effect: handleSubmit writes flags after the handler
returns, so resetting inside it can leave surprising submission state.

## Async saves and autosave

Capture the submitted snapshot. If the user edits while saving, blindly reset(savedData)
can overwrite new work. Choose explicit behavior: temporarily prevent editing, merge
intentionally, or update the baseline with resetDefaultValues while retaining live edits.
Pass what was actually saved, not a later getValues snapshot. Serialize/version autosaves
so older responses cannot mark newer values as saved. Handle server normalization
and partial responses before declaring the whole form clean.

For partial updates, define array deletion, null, omission and nested merge semantics
with the backend. dirtyFields alone is not a safe universal PATCH generator. On record
switch, prevent mixing old dirty data with the new record; key/remount or deliberate
reset after the application's unsaved-change policy.

Test discard, successful/failed save, refetch, record switch, rapid saves, and edits
during a pending request. A success message without persisted-data verification is
insufficient when persistence is part of the task.
