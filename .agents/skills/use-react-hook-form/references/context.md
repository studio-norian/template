# Context, Control, and Reusable Form Composition

Sources: [FormProvider](https://react-hook-form.com/docs/formprovider),
[useFormContext](https://react-hook-form.com/docs/useformcontext),
[control](https://react-hook-form.com/docs/useform/control),
[createFormControl](https://react-hook-form.com/docs/createFormControl),
[Connect form](https://react-hook-form.com/advanced-usage/connect-form),
[smart form](https://react-hook-form.com/advanced-usage/smart-form-component).

## One owner, explicit consumers

FormProvider receives the complete methods object: `<FormProvider {...methods}>`.
Descendants use useFormContext for methods and scoped useWatch/useFormState for
reactive UI. It does not render a native form or submit automatically. Outside a
provider the context is null even if the type signature appears non-nullable.

Avoid nesting providers for a single logical form; consumers see the nearest owner,
not merged methods. Render independent providers as siblings. Portals preserve React
context and event bubbling, which is distinct from DOM nesting. Avoid nested HTML forms.

Pass control explicitly when appropriate; it is an opaque internal object. Don't
read private properties or call underscore methods. Calling useForm again in a child
creates a separate store, not access to the parent. Type control with the matching
form generic instead of casting it to an unrelated smaller shape.

## Reuse choices

- One known form: typed useFormContext wrapper with a clear missing-provider error.
  Its generic is an assertion, not runtime proof of the provider shape.
- Reusable field: generic control/name props, FieldPath types, useController, and
  local useFormState. Preserve labels, refs, errors and widget semantics.
- Inline JSX/class consumer: a ConnectForm render-prop wrapper can expose methods.
- Typed form factory: create components once outside render; creating component
  definitions each render remounts fields. This factory is an application pattern,
  not an assumed RHF createForm API.
- Avoid child-cloning injection: it misses nested fields and weakens typing. Prefer
  context or explicit props.

## createFormControl (v7.55+)

Creates form methods, formControl for useForm({ formControl }), control for hooks,
and subscribe without React context. Use it when external consumers need form state;
it is optional, not a replacement required for ordinary forms. Choose this wiring
or context deliberately rather than wrapping its raw result in FormProvider.

Create one stable instance per intended lifetime, for example a lazy useState
initializer. Module-scope instances share state across all consumers and potentially
SSR requests; don't leak independent form records through a singleton. Do not create
a new control every render. Distinguish a safe module-level component factory from
a module-level mutable form store.

Connect React UI through useForm and scoped hooks with control. Standalone state
updates alone do not rerender unsubscribed consumers. Unsubscribe external observers
on disposal and clear record-specific drafts at the application's lifecycle boundary.
