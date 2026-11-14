# Implementation Recipes and Acceptance Scenarios

These are complete component examples for the contracts shown, not installed product
features. They assume the listed libraries/providers are already available and must
be type-checked against the actual installed versions when used. The v9-specific
contracts are grounded in [API checks](api-contracts.md); follow [state ownership](state-and-data.md).
Do not copy a demo save handler that does nothing and call the feature complete.

For this project, start with **recipe 3 (RHF)**. Recipe 1 explains the optional
Mantine Form library and is not the selected form implementation. Literal English
copy in teaching examples must move into i18next resources in application code.

## 1. Uncontrolled preferences with conditional fields and accepted baseline

Sources: [uncontrolled form](upstream/form-uncontrolled.md),
[values](upstream/form-values.md), [status](upstream/form-status.md).
Requires @mantine/core and @mantine/form with form.useWatchValue support. The client
parent supplies already-loaded initial data and a real save operation. Remount with
a record key when intentionally changing identity. save returns the accepted values,
which may include normalization by the service.

```tsx
'use client';

import { useRef, useState } from 'react';
import { Alert, Button, Checkbox, Fieldset, Group, Stack, TextInput } from '@mantine/core';
import { isEmail, useForm } from '@mantine/form';

type Preferences = { name: string; alerts: boolean; email: string };

export function PreferencesForm({ initial, save }: {
  initial: Preferences;
  save: (values: Preferences) => Promise<Preferences>;
}) {
  const saving = useRef(false);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const form = useForm<Preferences>({
    mode: 'uncontrolled',
    initialValues: initial,
    onValuesChange: () => { setSaved(false); setFailure(null); },
    validate: {
      name: (value) => value.trim() ? null : 'Enter a name',
      email: (value, values) => values.alerts ? isEmail('Enter a valid email')(value) : null,
    },
  });
  const alerts = form.useWatchValue('alerts');

  const submit = form.onSubmit(async (values) => {
    if (saving.current) return;
    saving.current = true;
    setPending(true);
    setFailure(null);
    setSaved(false);
    try {
      const accepted = await save({ ...values, name: values.name.trim(), email: values.email.trim() });
      form.setValues(accepted);
      form.setInitialValues(accepted);
      form.resetDirty(accepted);
      setSaved(true);
    } catch {
      setFailure('Your changes could not be saved. Please try again.');
    } finally {
      saving.current = false;
      setPending(false);
    }
  });

  return (
    <form onSubmit={submit}>
      <Stack>
        <Fieldset legend="Preferences" disabled={pending || form.submitting}>
          <Stack>
            <TextInput label="Name" required key={form.key('name')}
              {...form.getInputProps('name')} />
            <Checkbox label="Send email alerts" key={form.key('alerts')}
              {...form.getInputProps('alerts', { type: 'checkbox' })} />
            {alerts && <TextInput label="Email" autoComplete="email" required
              key={form.key('email')} {...form.getInputProps('email')} />}
          </Stack>
        </Fieldset>
        {failure && <Alert color="red" title="Save failed" role="alert">{failure}</Alert>}
        {saved && <p role="status">Preferences saved.</p>}
        <Group>
          <Button type="submit" loading={pending || form.submitting}>Save</Button>
          <Button type="button" variant="default" disabled={pending || form.submitting}
            onClick={() => { form.reset(); setFailure(null); setSaved(false); }}>
            Reset
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
```

The feature intentionally disables editing during save. If editing during save is
required, preserve post-submit edits rather than replacing them with the accepted
snapshot. The ref blocks duplicate saves; pending tracks the actual save lifetime
even if a duplicate submit event causes the form library's submitting flag to reset.
The form keeps hidden email in draft; change that policy explicitly if the domain
requires clearing it when alerts are disabled. Match validation/normalization rules
to the real contract (for example, trim before validating if surrounding whitespace
should be accepted). Remount/dispose policy must prevent stale external side effects.

**Acceptance:** toggling alerts shows/hides email immediately; invalid enabled email
blocks save; rejected save preserves values; accepted normalized response becomes
the reset baseline; reset updates uncontrolled inputs; no-op persistence isn't used.

## 2. Typed selection with a numeric ID

Source: [Select](upstream/core-select.md), [verified generic signature](api-contracts.md).
Use only if installed Select supports primitive generics. This demonstrates a nullable
numeric ID without replacing it with a whole option object or falsy check.

```tsx
'use client';
import { Select } from '@mantine/core';

type Team = { id: number; name: string };
export function TeamSelect({ teams, value, onChange }: {
  teams: Team[];
  value: number | null;
  onChange: (value: number | null) => void;
}) {
  return (
    <Select<number>
      label="Team"
      placeholder="Choose a team"
      searchable
      clearable
      clearButtonProps={{ 'aria-label': 'Clear team' }}
      nothingFoundMessage="No matching teams"
      data={teams.map((team) => ({ value: team.id, label: team.name }))}
      value={value}
      onChange={(next) => onChange(next)}
    />
  );
}
```

For older string-only APIs, adapt at the component boundary with a collision-free
string-ID lookup and explicitly map null. Don't use Number(null), which yields zero.
For remote options, preserve the selected label and separate search request state
from selection; see [state/data](state-and-data.md).

**Acceptance:** ID 0 remains selectable, clear emits null, labels can change without
changing identity, and keyboard search/selection works. Reject duplicate identifiers
at the data boundary rather than relying on a visual dropdown to disambiguate them.

## 3. Mantine with an existing React Hook Form owner

Sources: [Select](upstream/core-select.md), [NumberInput](upstream/core-number-input.md)
and the project's use-react-hook-form skill. This example uses string IDs deliberately
for compatibility; no @mantine/form is involved. Requires react-hook-form already
chosen by the project.

```tsx
'use client';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, Button, NumberInput, Select, Stack } from '@mantine/core';

type Draft = { team: string | null; seats: number | string };
export function AssignmentForm({ save }: {
  save: (values: { team: string; seats: number }) => Promise<void>;
}) {
  const [failure, setFailure] = useState(false);
  const { control, handleSubmit, formState: { isSubmitting } } = useForm<Draft>({
    defaultValues: { team: null, seats: '' },
  });

  return (
    <form onSubmit={handleSubmit(async ({ team, seats }) => {
      setFailure(false);
      if (team === null || typeof seats !== 'number') return;
      try { await save({ team, seats }); }
      catch { setFailure(true); }
    })}>
      <Stack>
        <Controller control={control} name="team" rules={{ required: 'Choose a team' }}
          render={({ field, fieldState }) => (
            <Select label="Team" data={[{ value: 'design', label: 'Design' }]}
              name={field.name} ref={field.ref} value={field.value}
              onChange={(value) => field.onChange(value)} onBlur={field.onBlur}
              disabled={isSubmitting} error={fieldState.error?.message} />
          )} />
        <Controller control={control} name="seats"
          rules={{ validate: (value) =>
            (typeof value === 'number' && Number.isInteger(value) && value >= 1) ||
            'Enter a positive whole number' }}
          render={({ field, fieldState }) => (
            <NumberInput label="Seats" name={field.name} ref={field.ref}
              value={field.value} onChange={field.onChange} onBlur={field.onBlur}
              disabled={isSubmitting} error={fieldState.error?.message} />
          )} />
        {failure && <Alert color="red" role="alert">Could not save. Try again.</Alert>}
        <Button type="submit" loading={isSubmitting}>Save assignment</Button>
      </Stack>
    </form>
  );
}
```

Replace demo team options with the feature's actual data. The value adapter preserves
NumberInput's empty string while editing; validation defines when it is a domain
integer. For schema transforms use the correct RHF resolver/input/output types rather
than a blanket cast. Client parent/service supplies save in this static application.

**Acceptance:** clearing either input shows a useful validation error, failed save
preserves draft, field refs support error focus, and no double registration exists.

## Composition rehearsal: data workspace with edit modal

Read [Application UI](ui-application.md), select TableSort/TableSelection and a shell
pattern, then [overlays](components-overlays.md), [state/data](state-and-data.md) and
[accessibility](accessibility.md). Use stable row IDs; derive search/sort/page before
rendering. Open a titled modal from a named row action and initialize a keyed editor.
On success update the accepted record and close per the requested flow. On failure
retain the modal/draft; on close return focus to a still-existing row action.

**Acceptance:** filtered rows keep correct selection, keyboard opens/edits/closes,
select dropdown inside modal does not dismiss it unexpectedly, save failure is visible,
short-window actions remain reachable, and list refresh doesn't erase an active draft.

## Composition rehearsal: article/help page

Read [Blog UI](ui-blog.md), select one card layout and TOC pattern, then
[Page Sections](ui-page-sections.md) only if a hero/FAQ is needed. Use stable route
and heading IDs, actual scroll host and meaningful image semantics. Keep one h1 and
coherent h2/h3 sections. Connect TOC links to real headings rather than mock active state.

**Acceptance:** keyboard TOC links reach the intended headings without hiding beneath
the sticky header; narrow layout retains all content; missing images/long titles work;
both schemes are readable and static routes match the actual deployment.
