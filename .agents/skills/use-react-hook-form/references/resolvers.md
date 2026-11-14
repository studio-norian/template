# Schema Resolvers and Parsed Output

Sources: [resolver catalog](https://react-hook-form.com/integrations/resolvers),
[Zod](https://react-hook-form.com/integrations/zod), [Yup](https://react-hook-form.com/integrations/yup),
[custom resolver](https://react-hook-form.com/advanced-usage/custom-hook-with-resolver).

## Select and integrate

Use an existing approved schema library when possible. RHF, @hookform/resolvers and
the schema library are separate dependencies with compatibility constraints. Check
their installed versions/exports and adapter documentation before adding/upgrading.
Do not infer compatibility from an old sandbox or a blanket Zod-v4 version claim.

The official catalog includes AJV, ata-validator, ArkType, Class Validator,
computed-types, Effect, fluentvalidation-ts, io-ts, Joi, Nope, Standard Schema,
Superstruct, typanion, TypeBox, TypeSchema, Valibot, Vest, VineJS, Yup and Zod.
The linked comparison lists output inference and firstError/all support per adapter;
not every adapter supports both. Use its exact subpath/export instead of guessing.

Configure resolver on useForm. Async is the common default; use sync only when all
checks are synchronous and the adapter supports it. Supported raw:true returns raw
rather than transformed values. Verify adapter-specific options instead of assuming
every resolver exposes an identical implementation.

## Zod and Yup

With Zod use zodResolver(schema), and distinguish z.input from z.output for transforms:

```ts
type Input = z.input<typeof schema>
type Output = z.output<typeof schema>
const methods = useForm<Input, undefined, Output>({
  resolver: zodResolver(schema),
  defaultValues,
})
```

This fragment assumes compatible imported z/useForm/zodResolver and defaults matching
Input. getValues reads raw fields; handleSubmit receives Output. Coercing a number
does not automatically express an empty-value policy; test empty strings and NaN.

With Yup align yup.InferType with casting/defaults/nullability, and pass dynamic
context through useForm({ context }), which takes precedence over resolver schema
options. Put validation in the schema instead of duplicating it in register.

## Custom resolver contract

Implement Resolver<Input, Context, Output> according to installed typings. Receive
values, context and options (including names/criteriaMode). Return validated or
transformed values with errors:{} on success; values:{} with nested FieldErrors on
failure. Dotted flat keys are not equivalent to nested errors:
`{ address: { city: { type: 'required', message: 'Enter a city.' } } }`.

Preserve first/all message semantics and map arrays correctly. Reuse the official
adapter before writing a custom one. Define stable reusable schema/resolver logic;
context can carry dynamic constraints. Avoid network work on every keystroke without
an intentional latency/cancellation/cache strategy.

Test input/output types, transformed payload, nested/array errors, optional branches,
schema context and async failure. Schema parsing is also needed at the real backend;
sharing a schema does not share authentication or authorization.
