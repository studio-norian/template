# Fundamentals and First Form

Sources: [Get Started](https://react-hook-form.com/get-started),
[API](https://react-hook-form.com/docs), [Guides](https://react-hook-form.com/guides).

RHF owns form values/validation state in a store and updates React consumers through
subscriptions. Native registered inputs normally remain uncontrolled; controlled
widgets connect through Controller. Neither requires duplicating every value in
React useState. Client validation improves feedback; the persistence boundary still
validates the payload independently.

## Establish the contract

1. Inspect existing packages and patterns. If adding RHF is part of the agreed task,
   use the project's package manager and dependency policy; do not install optional
   resolvers, lenses, or a UI framework by default.
2. Define the raw field type, defaults, expected submission type and save operation.
3. Choose one useForm owner per logical form and connect every field to it.
4. Choose register for native inputs, Controller/useController for controlled widgets.
5. Show pending, validation and request errors; verify submitted data, not only visuals.

Minimal TypeScript pattern (a Client Component in an App Router app):

```tsx
'use client'

import { useForm } from 'react-hook-form'

type Values = { displayName: string }

export function SettingsForm({ save }: { save: (values: Values) => Promise<void> }) {
  const { register, handleSubmit, setError,
    formState: { errors, isSubmitting } } = useForm<Values>({
    defaultValues: { displayName: '' },
  })

  return (
    <form noValidate onSubmit={handleSubmit(async (values) => {
      try {
        await save(values)
      } catch {
        setError('root.server', { message: 'Could not save. Please retry.' })
      }
    })}>
      <label htmlFor="display-name">Display name</label>
      <input id="display-name" aria-invalid={!!errors.displayName}
        aria-describedby={errors.displayName ? 'display-name-error' : undefined}
        {...register('displayName', {
          validate: value => value.trim().length > 0 || 'Enter a display name.',
        })} />
      {errors.displayName && <p id="display-name-error" role="alert">
        {errors.displayName.message}
      </p>}
      {errors.root?.server && <p role="alert">{errors.root.server.message}</p>}
      <button type="submit" disabled={isSubmitting}>Save</button>
    </form>
  )
}
```

The save callback represents the application's real persistence boundary; it does
not create an endpoint. In this starter it must originate in compatible client code,
not an arbitrary function serialized from a Server Component. Validation here does
not trim the submitted value: normalize separately if the contract requires it.
Add success/reset behavior according to [values and reset](values-reset.md).
