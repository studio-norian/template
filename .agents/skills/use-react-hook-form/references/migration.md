# Version Gates and v8 Beta Migration

Sources: [API](https://react-hook-form.com/docs),
[v7 → v8 beta](https://react-hook-form.com/migrate-v7-to-v8),
[releases](https://github.com/react-hook-form/react-hook-form/releases).

The consulted documentation labels v7 stable and v8 beta. Inspect lockfiles and
installed exports before choosing any recent helper. The following minimums are
as documented on the source pages at consultation time, not versions installed here.

| Feature | Documented version |
| --- | --- |
| Async defaults/reactive values/isLoading | 7.41 |
| root errors | 7.43 |
| Form (still documented beta) | 7.44 |
| Form-level disabled | 7.48 |
| Reactive errors | 7.49 |
| validatingFields | 7.51 |
| subscribe / createFormControl | 7.55 |
| isReady / reactive validation modes | 7.56 |
| useWatch compute | 7.61 |
| getValues dirty/touched filters | 7.63 |
| Watch component | 7.65 |
| FormState component / Controller exact option | 7.68 |
| useForm validate | 7.72 |
| setValues | 7.74 |
| resetDefaultValues | 7.77 |
| Field-array disabled | 7.79 (row flag documented from 7.80) |
| FieldArray component / revised exact ancestor matching | 7.81 |
| setValue/setValues delayError option | 7.82 |
| Function Form action / handleSubmit returned result | 7.84 |
| getErrors | 7.86 |
| OpaqueTypes / trigger shouldTouch | 7.87 |
| Core ErrorMessage | 7.88 |

New APIs do not justify an unsolicited upgrade. Use supported existing alternatives
where they meet the task, or explain a required version change under dependency rules.

## v8 beta checklist

1. Read the current migration page and exact selected prerelease notes; beta behavior
   can change. Confirm React/schema/resolver/lenses compatibility and available checks.
2. Generated array id becomes key; keyName is removed. Update render keys without
   changing domain IDs. v8 adds primitive flat arrays represented as value/key rows.
3. watch(callback) and WatchObserver are removed; use subscribe and cleanup. Watch
   uses name instead of names.
4. Public any types move toward unknown, including callbacks/events/context. Annotate
   and narrow actual values instead of replacing errors with casts.
5. Read-method references (register/watch/getValues/getErrors/getFieldState) change
   with form state for Compiler support. Review effect/memo dependencies, manual
   registration loops and destructuring; the owning useForm object stays stable.
6. In compiled nested components, use useFormState/useWatch rather than relying on
   a memoized provider snapshot. Pass local state into getFieldState where needed.
7. Controller stores the actual supplied element rather than the old focus proxy;
   retest error focus, custom refs and native validation.
8. Empty valueAsDate becomes null instead of Invalid Date; update guards/schema types.
9. The migration page says the setValue whole-array change is planned, not shipped
   in the consulted beta. Prefer replace, but don't claim an unimplemented removal.
10. Verify defaults, conversion, submission output, subscriptions, arrays and focus
    against the actual compiled app and relevant tests.

Older v6 patterns such as ref={register(...)} or outdated Controller props should
be translated to the installed API, not mixed into v7 examples. NestedValue is
deprecated; older @hookform/error-message and newer core ErrorMessage differ.
