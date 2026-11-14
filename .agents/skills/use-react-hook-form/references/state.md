# Form State and Scoped State Readers

Sources: [formState](https://react-hook-form.com/docs/useform/formstate),
[useFormState](https://react-hook-form.com/docs/useformstate),
[FormState component](https://react-hook-form.com/docs/useformstate/formstate),
[getFieldState](https://react-hook-form.com/docs/useform/getfieldstate).

## Read during render

formState is a Proxy: destructure the properties the component needs during render
to establish subscriptions. Reading only inside a callback, or behind short-circuit
logic, can leave state stale. Updates are batched; when an effect observes the whole
formState, follow the documented whole-object dependency pattern.

Prefer useFormState({ control, name, exact, disabled }) in the leaf that displays
state. Name scopes notifications; it does not turn form-wide isValid/isDirty into
the validity/dirtiness of that one field. Use getFieldState for per-field flags.

## Flag meanings

| State | Meaning and caveat |
| --- | --- |
| isDirty | Whole-form comparison with defaults; reverting to defaults can clear it. |
| dirtyFields | Field-level change map, not a complete patch protocol or equivalent to isDirty. |
| touchedFields | Interaction/blur state, independent of valid or changed. |
| errors | Stored errors according to validation timing, not a fresh validation result. |
| isValid | Validation-derived validity; not the same as errors being manually emptied. |
| isValidating / validatingFields | Validation in flight, with async field detail where supported. |
| isSubmitting | Pending work returned/awaited by submit handler, not detached promises. |
| isSubmitted / submitCount | Submission history retained until appropriate reset. |
| isSubmitSuccessful | Library submission result; confirm the application save actually succeeded. |
| isLoading | Async defaultValues loading only. |
| isReady | Parent subscriptions ready; gate child-effect writes when necessary. |
| defaultValues / disabled | Current baseline and configured form-disabled state. |

FileList/File and custom class dirty comparisons have limitations; track special
value lifecycle explicitly. A TypeScript opaque-type registration does not fix runtime
comparison semantics. Complete defaults avoid undefined-versus-empty surprises.

setError forces isValid false immediately; subsequent validation recomputes it.
clearErrors removes stored errors without recomputing validity. The docs differ on
some initial isValid timing; verify subscriptions and chosen mode rather than
assuming empty errors means a valid, submitted form.

## getFieldState and component alternative

getFieldState(name, formState?) returns dirty/touched/invalid/error and supported
validating state. Establish the corresponding state subscriptions, or pass a scoped
useFormState result. This does not run validation. Match the exact registered path.

FormState (v7.68+) exposes useFormState through a render prop for small inline UI.
It was previously documented as FormStateSubscribe; verify the actual export.
Read desired properties in its render callback; do not mutate form state there.
