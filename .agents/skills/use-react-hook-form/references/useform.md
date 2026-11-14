# useForm Configuration

Source: [useForm](https://react-hook-form.com/docs/useform).

## Defaults and external data

- Provide an object-shaped form with complete defaultValues. Avoid undefined for
  controlled fields; choose empty string, false, empty array or nullable values
  compatible with the widget and schema.
- defaultValues are cached. Changing a prop later does not load a different record.
  Use values, reset(data), or a deliberate keyed remount when switching records.
- Async defaultValues runs once per mount; isLoading describes that loading only.
  Catch load failures and provide deliberate fallback/error UI. The consulted guide
  warns that an uncaught rejection can leave isLoading true.
- values is reactive and deep-compared. Changed content resets the form; identical
  new objects do not require memoization. Use resetOptions.keepDirtyValues when
  background updates should preserve edits, with a dirtyFields subscription.
- values normally updates the defaults too; keepDefaultValues preserves the old
  baseline. Neither option is a universal conflict-resolution strategy.
- errors accepts external errors: keep its reference stable to avoid repeated updates.
  Pass changing resolver data through context, not duplicated form fields.

## Validation timing and presentation

| Option | Decision |
| --- | --- |
| mode | onSubmit (default), onBlur, onChange, onTouched, all. onTouched validates on first blur then changes; frequent validation has cost. |
| reValidateMode | After submission, revalidate erroneous inputs onChange by default; onBlur/onSubmit are alternatives. |
| criteriaMode | firstError by default, or all when the validator supports multiple messages per field. |
| delayError | Delay displaying an error; this is not network-validation debouncing. |
| shouldFocusError | Default true; needs a mounted focusable registered ref. |
| resolver | Schema/custom validation owner; do not expect built-in rules to run as a second validator. |
| validate | Recent form-level built-in validation API; see [validation](validation.md) and version gate. |

With onBlur/onTouched, controlled adapters must forward onBlur. Read mode and
reValidateMode separately when diagnosing errors that change timing after submit.

## Lifecycle and platform options

- shouldUnregister defaults false: values survive unmount. true discards unmounted
  inputs and changes default-value merging. Hidden/unmounted/CSS-hidden/disabled
  are different; see [conditional fields](conditional-wizards.md).
- disabled disables associated fields and affects validation/submitted values;
  controlled inputs must receive field.disabled. For read-only data retention,
  prefer a compatible readOnly UI rather than assuming disabled values are submitted.
- shouldUseNativeValidation uses browser reportValidity and requires real input refs
  and string messages; use supported onSubmit/onChange behavior. It is distinct from
  progressive and does not work like native validation in React Native.
- progressive forwards compatible validation rules as HTML attributes. It does not
  create a backend or guarantee no-JavaScript submission in a static desktop app.
- formControl connects a stable createFormControl instance; see [context](context.md).

Keep effect dependencies focused on the methods actually used, not the whole methods
object. Check method-reference changes during migration. Never call reset/setValue
during render. Consult [migration](migration.md) for minor-version-specific options.
