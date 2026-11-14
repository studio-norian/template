# Native Registration, Removal, and Conversion

Sources: [register](https://react-hook-form.com/docs/useform/register),
[unregister](https://react-hook-form.com/docs/useform/unregister),
[transforms](https://react-hook-form.com/advanced-usage/transform-and-parse).

## Wire the native contract

Spread register(name, options) onto input/select/textarea: name, ref, onChange and
onBlur all matter. Forward ref to the actual input, using inputRef when required by
the component. Compose custom handlers rather than overwriting registration props.
Register options support onChange/onBlur callbacks; preserve the library's handlers.

Use stable dot paths (`address.city`, `items.0.quantity`) and unique names except
intentional radio/checkbox groups. For groups, provide consistent rules on every
registration, or share one register result; later options can replace earlier ones.
Keep domain field names distinct from reserved error keys such as root/form/type/ref.

Use defaultValue/defaultChecked or central defaultValues for uncontrolled inputs;
binding value without a controlled adapter prevents normal editing. Custom manual
registration is possible but requires explicit updates, validation flags and focus
handling. Prefer Controller when a widget exposes values instead of native events.

## Conversion boundaries

| Mechanism | Behavior |
| --- | --- |
| valueAsNumber | Converts before validation; empty/invalid input can produce NaN. Check actual numeric validity. |
| valueAsDate | Converts to Date; invalid/empty behavior differs in v8 beta. |
| setValueAs | Custom native value conversion; ignored when valueAsNumber/valueAsDate is active. |
| Controller adapter | Parse widget output through field.onChange; keep display-format state distinct when necessary. |
| Resolver transform | Changes validated submission output; raw getValues can still differ. |

Define defaults in the intended form representation instead of expecting input
conversions to normalize the default-value baseline. The site's register and advanced
transform pages differ on some default/programmatic-conversion details; verify the
installed behavior before relying on it. Test empty, partial, NaN, invalid date and
programmatic updates. Avoid double coercion; `Number('')` becoming 0 may be unwanted.
If a formatted widget needs local text to preserve `-` or `1.`, synchronize that
display state on reset/external updates rather than maintaining two divergent values.

File inputs produce FileList and need explicit handling for cancel, replacement,
upload and reset. Do not programmatically set a nonempty browser file-input value.
HTML input types/constraints are not equivalent to application validation or parsing.

## Unregister

unregister(name or names, options) removes registration, value and built-in rules
unless selected keep flags preserve relevant state. Options cover dirty/touched/error,
value/default, valid and validating state; inspect installed signatures.

Unmount the registered input too, or it registers again on render. Unregister does
not rewrite a resolver schema; make the schema conditional separately. Preserving
isValid/dirty flags is temporary and does not freeze future validation/comparison.
Avoid unregister-on-unmount in field-array reorder/virtualization workflows.
