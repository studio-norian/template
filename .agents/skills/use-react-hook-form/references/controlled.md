# Controller and useController

Sources: [useController](https://react-hook-form.com/docs/usecontroller),
[Controller](https://react-hook-form.com/docs/usecontroller/controller),
[mixing inputs](https://react-hook-form.com/advanced-usage/controlled-and-uncontrolled).

Use Controller for inline adapters; useController for reusable controlled field
components. Both register the field: never also spread register for the same field.
Use the owning form's control, or the matching FormProvider.

## Adapter checklist

| RHF contract | Widget mapping |
| --- | --- |
| field.value | value, checked, selected or another documented value prop. |
| field.onChange | Report the value/event once; adapt onValueChange/onCheckedChange/onChangeText as needed. |
| field.onBlur | Forward blur for touched state and onBlur/onTouched validation. |
| field.name | Preserve native naming when the widget supplies an input. |
| field.ref | Actual focusable input or supported focus interface, not a wrapper div. |
| field.disabled | Forward to widget and account for omitted submission data. |
| fieldState | Render invalid/error/dirty/touched/validating state locally. |

Provide defined defaults through useForm; don't send undefined through onChange.
Choose null/empty values supported by the widget and schema. onChange accepts a
value or event; objects with a target property can be interpreted as events, so
verify complex widget payloads rather than passing arbitrary objects blindly.

```tsx
<Controller
  name="enabled"
  control={control}
  render={({ field, fieldState }) => (
    <input type="checkbox" name={field.name} ref={field.ref}
      checked={field.value} onChange={e => field.onChange(e.target.checked)}
      onBlur={field.onBlur} disabled={field.disabled}
      aria-invalid={fieldState.invalid} />
  )}
/>
```

This adapter fragment assumes a boolean default and an accessible label supplied by
its field wrapper. Do not add another setValue call for the same normal change.
Local widget-only UI state is fine; synchronize it when external values/reset change.

Rules use the same built-in validation model, but transformations for a controlled
widget belong in its adapter or resolver. Avoid shouldUnregister with array rows.
Recent exact defaults true here, unlike useWatch/useFormState; ancestor/child matching
changed in v7.81. Verify version and use exact:false for a whole-object controller
that should react to child-path writes.

Test initial value, edit, blur, reset, disabled behavior, error focus and remount.
For MUI/AntD/React-Select/shadcn, inspect the installed widget's API; spreading field
is insufficient when its event/value/ref props differ.
