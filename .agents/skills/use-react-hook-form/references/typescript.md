# TypeScript Contracts and Exported Type Families

Sources: [TypeScript](https://react-hook-form.com/ts),
[opaque types](https://react-hook-form.com/advanced-usage/opaque-types).

## Input, context, output

Use useForm<Input, Context, Output> when a resolver transforms data. Input describes
field values/defaults; Context is the validator's external context; Output is what
handleSubmit receives. Do not type getValues as parsed output or assume controlled
inputs automatically hold the schema's normalized value.

Type callbacks with SubmitHandler/SubmitErrorHandler when helpful. The optional Form
component uses FormSubmitHandler with a payload object including serialized data;
it is not the same signature as a plain handleSubmit callback.

## Lookup map

| Export family | Use |
| --- | --- |
| FieldValues, FieldPath/Path, FieldPathByValue | Generic constraints, valid nested names, fields matching a value type. |
| Control, UseFormProps, UseFormReturn | Owning form configuration and reusable control/method props. |
| Resolver, ValidateForm, RegisterOptions | Schema/custom/built-in validation contracts. |
| UseFormRegister/Return, UseFormUnregister | Native field wrappers and registration. |
| UseFormWatch/Subscribe, UseWatchProps, WatchProps | Reactive/snapshot observation interfaces. |
| UseFormStateProps, FormStateProps, FormState, FormStateProxy | State/subscription/component types; distinguish similarly named value exports. |
| UseFormHandleSubmit, SubmitHandler, SubmitErrorHandler, FormSubmitHandler | Submission and invalid callbacks. |
| UseFormReset/ResetField/ResetDefaultValues, KeepStateOptions | Baseline/reset operations. |
| UseFormSetValue/SetValues/SetFocus/Trigger | Programmatic writes, focus and validation. |
| UseFormSetError/ClearErrors/GetErrors/GetValues/GetFieldState | Error/value/state imperative access. |
| FieldError, FieldErrors, ErrorOption, Field | Error shape and field metadata; don't mutate internal field objects. |
| UseControllerProps/Return, ControllerProps/RenderProps/FieldState | Controlled wrappers and adapters. |
| UseFieldArrayProps/Return, FieldArrayProps, FieldArrayWithId, FieldArrayMethodProps | Typed array rows, methods and focus options. |
| FormProviderProps, FormProps, Mode | Context, optional submission component, validation modes. |
| OpaqueTypes | Recent type-level leaf registry. |

Consult the installed declarations for generics/availability rather than copying
this inventory as a declaration file. Keep generic control/name types aligned;
Control<SpecificForm> is not automatically assignable to Control<FieldValues>.
Use literal indexed paths (`as const` where needed) without casting invalid strings
into existence. Runtime external error keys still need validation.

## Rich/opaque values

OpaqueTypes (v7.87+) supports module augmentation to stop recursive path/error helpers
at custom class values such as Dayjs/Decimal/Luxon. Declare augmentation in a file
included by TypeScript and import the original module so it augments rather than
replaces it. Changes are global to the project's type program.

This optimizes type inference; it does not add runtime validation, serialization or
reliable class dirty comparison. Date/File/FileList already receive special handling.
Prefer plain data when appropriate; serialize rich values explicitly for persistence.
NestedValue is deprecated since v7.33; use ordinary field types with Controller.
For excessive type recursion, inspect recursive shapes/third-party classes before
removing type safety with any or broad assertions.
