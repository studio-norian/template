# Mantine Form Lifecycle

Sources: [setup](upstream/form-package.md), [useForm](upstream/form-use-form.md),
[uncontrolled](upstream/form-uncontrolled.md), [getInputProps](upstream/form-get-input-props.md),
[values](upstream/form-values.md), [status](upstream/form-status.md),
[context](upstream/form-create-form-context.md), [actions](upstream/form-actions.md),
[useField](upstream/form-use-field.md), [recipes](upstream/form-recipes.md),
[all inputs](upstream/form-all-inputs.md).

**Project routing:** use React Hook Form for new/editable forms in this starter.
Read use-react-hook-form and [state/data adapters](state-and-data.md); the reference
below documents Mantine Form for understanding upstream examples or other projects.
It is not a recommendation to install a second form owner. Do not synchronize two
form libraries on every keystroke. For Mantine Form, model explicit initial values
matching each input's null/empty/number/boolean/array contract.

## Controlled versus uncontrolled

Controlled mode is the default and exposes reactive form.values. The docs recommend
explicit `mode: 'uncontrolled'` for performance: values live in a ref, getInputProps
returns defaultValue/defaultChecked and updates use `key={form.key(path)}` to remount
the field when necessary. form.values is not a live subscription in this mode.

Use form.getValues() for an imperative current snapshot, onValuesChange for changes,
and the documented watch/field-subscription patterns for conditional UI. Reading
getValues during render doesn't subscribe the component, and placing it in effect
dependencies doesn't make uncontrolled edits trigger that effect. Don't convert every
field to controlled solely to display one dependent section.

In the consulted v9 API, `const enabled = form.useWatchValue('enabled')` subscribes
rendered UI to that field. `form.watch(path, callback)` is for reactions. Both are
hook-based APIs: call unconditionally at component/custom-hook top level, not in an
event handler, condition or changing-length loop. Earlier installations may not have
useWatchValue; check their documented subscription strategy. See [recipes](recipes.md).

## Minimal submission pattern

```tsx
'use client';
import { useState } from 'react';
import { Alert, Button, Stack, TextInput } from '@mantine/core';
import { isEmail, useForm } from '@mantine/form';

export function ContactForm({ save }: {
  save: (values: { email: string }) => Promise<void>;
}) {
  const [failure, setFailure] = useState<string | null>(null);
  const form = useForm({
    mode: 'uncontrolled',
    initialValues: { email: '' },
    validate: { email: isEmail('Enter a valid email') },
  });
  return (
    <form onSubmit={form.onSubmit(async (values) => {
      setFailure(null);
      try { await save(values); }
      catch { setFailure('Could not save. Please try again.'); }
    })}>
      <Stack>
        <TextInput label="Email" autoComplete="email" required
          key={form.key('email')} {...form.getInputProps('email')} />
        {failure && <Alert color="red" title="Save failed">{failure}</Alert>}
        <Button type="submit" loading={form.submitting}>Save</Button>
      </Stack>
    </form>
  );
}
```

The save function must come from a client-side owner/service in this static app;
don't pass a nonserializable function from a Server Component. This example preserves
edits on failure; define accepted-baseline/reset behavior for the actual feature.

## Binding and state

- Spread getInputProps without accidentally overwriting onChange/onBlur/ref. Use
  `{ type: 'checkbox' }` for checked inputs. Individual radios support type:radio plus
  value in current docs; check installed support and distinguish Radio.Group's contract.
- enhanceGetInputProps can centrally add disabled/readOnly/other props. Extra options
  passed to getInputProps are metadata for enhancement, not automatically DOM props.
- isTouched/isDirty expose interaction/change status. resetTouched/resetDirty and
  setInitialValues serve different purposes. Dirty compares against a baseline;
  saving successfully should update that baseline intentionally.
- form.submitting follows a returned Promise. Fire-and-forget saves won't keep it
  active. form.validating/isValidating track async validation separately.
- form.reset restores initial values and clears relevant status/errors. A browser
  reset button needs the documented onReset integration if form state must reset too.

## Context, actions and single fields

createFormContext provides a typed provider/context/useForm trio for deeply composed
fields. Keep instances isolated and avoid nested HTML forms. External createFormActions
targets a named form; use unique instance names so one editor doesn't modify another.
Actions aren't a replacement for application data ownership.

useField is a smaller single-input API with getInputProps, value/error/status/reset
and validation. Its documented recommendation/default behavior differs from useForm:
controlled single fields often provide the simplest reactive state. Read its own
async validation caveats instead of assuming useForm's debounce/cancellation applies.

Use [validation/lists](form-validation.md) for nested paths, async rules, schema
resolvers, record initialization and transforms.
