# Validation, Nested Fields and Data Boundaries

Sources: [validation](upstream/form-validation.md), [validators](upstream/form-validators.md),
[schemas](upstream/form-schema-validation.md), [errors](upstream/form-errors.md),
[nested](upstream/form-nested.md), [values](upstream/form-values.md),
[status](upstream/form-status.md), [recipes](upstream/form-recipes.md).

This page describes **Mantine Form** APIs. In this project, use RHF + zodResolver
for drafts/validation and Mantine for presentation. Do not apply getInputProps,
schemaResolver or formRootRule instructions to RHF's useForm; their contracts differ.
Read use-react-hook-form/resolvers and use-zod for the selected implementation.

## Validation rules

Rules return an error React node or null, not a truthy “valid” flag. A rules object can
validate nested structures; each rule receives value, all values, path and, in current
v9 async support, an AbortSignal. formRootRule handles object/array-level invariants
alongside field rules. A whole-form function returns an errors map by dotted path.

Built-ins cover isNotEmpty, isEmail, isInRange, hasLength, matches, matchesField,
isUrl and isOneOf as documented. Check empty/null/number semantics instead of assuming
HTML required and a helper enforce the same rule. Browser validation is not runtime
validation of external/native data.

Choose submit/onBlur/onChange validation deliberately. validateInputOnChange and
validateInputOnBlur can target fields; clearInputErrorOnChange controls clearing.
form.validate updates errors; form.isValid checks without setting errors. setErrors,
setFieldError, clearErrors and clearFieldError support external failures. Focus the
first invalid input using getInputNode after failed submission when appropriate.

## Async validation

Current v9 rules may return Promises; explicit validation and isValid then return
Promises as inferred by types. Await results. Use form.validating/isValidating for
feedback and pass the supplied AbortSignal to cancel superseded requests. Debounce
field validation using validateDebounce where supported; it applies to automatic
field validation, not explicit validate or onSubmit. Don't assume validation failure
is the same as a network failure; explain retryable failures without losing edits.

## Schemas and transformations

v9 has `schemaResolver` in @mantine/form for Standard Schema-compliant libraries,
including Zod v4, Valibot and ArkType. Use `{ sync: true }` only for a genuinely
synchronous schema. Async refinements require the asynchronous resolver path.
Older examples may use dedicated resolver packages; verify version before importing.
The source description still mentions yup/joi/superstruct; that doesn't guarantee
they implement the current Standard Schema contract without an appropriate adapter.

Keep editable input types distinct from accepted domain types. NumberInput can be
number|string, Select uses its chosen primitive type|null and dates use strings. Do not assume validation
transforms automatically replace draft/submission values: the inspected schemaResolver
returns errors and discards successful schema output. Use documented transformValues
or an explicit successful parse at submission. In v9 useForm's second generic is the
transformed output type, not the transformation function type. getTransformedValues
can inspect that mapping. Load use-zod when implementing actual schemas.

## Nested objects and lists

Use paths such as `users.0.email` with getInputProps/setFieldValue and matching errors.
Use insertListItem/removeListItem/reorderListItem/replaceListItem for list operations.
Each rendered row needs a stable row ID as React key; uncontrolled fields inside the
row need form.key(path) as well. Using index alone as the outer key can move values,
focus and errors to the wrong row after removal/reorder.

Validate both item fields and collection rules (minimum length, duplicates, totals).
Check how hidden/removed fields affect submission and validation. A stepper must
validate the requested step before advancing and the complete form before final save.

## Initialize, update and reset

form.initialize sets both current and initial values once; subsequent calls are
ignored. It overwrites edits made before initialization, so coordinate loading/editing
or guard it explicitly. Switching records needs a new keyed form instance or an
intentional values/baseline update, not repeated initialize calls.

setValues shallow-merges partial top-level values; nested siblings need care.
setInitialValues changes the reset baseline, not necessarily current UI. Use resetDirty
with the accepted values after save where appropriate. Guard late query/native results
so an older record doesn't overwrite a newer draft. Test reset, list reorder, malformed
data, submit rejection, validation races and remount behavior.

Catch expected failures inside the async submit handler and expose a visible error;
do not rely on form.submitting clearing to mean a rejected save was handled. Source
inspection and distinctions between validation/transform/submission are recorded in
[API contracts](api-contracts.md). For a concrete lifecycle read [recipes](recipes.md).
