# Watching, Subscribing, and Snapshot Reads

Sources: [watch](https://react-hook-form.com/docs/useform/watch),
[useWatch](https://react-hook-form.com/docs/usewatch),
[Watch](https://react-hook-form.com/docs/usewatch/watch),
[subscribe](https://react-hook-form.com/docs/useform/subscribe),
[getValues](https://react-hook-form.com/docs/useform/getvalues).

| Need | API |
| --- | --- |
| Small-form value read in render | watch(name/names); no name watches everything at the owner. |
| Isolated reactive UI | useWatch in a child, or Watch render-prop component. |
| Derived output | useWatch({ name, compute }) where supported. |
| Current values once in handler | getValues(name/names/no argument), no subscription. |
| External side effect | subscribe with selected formState keys, no React rendering. |
| Reactive errors/status | useFormState; see [state](state.md). |

## Reactive values

Watch only the narrow fields needed. Put useWatch inside the component that displays
the result; placing it in the form root still re-renders that root. compute can
return a derived value with deep comparison to avoid irrelevant updates. Keep it pure.
Watch (v7.65+) accepts the corresponding options plus render; use name, not deprecated
names. Components may be conditionally rendered; hooks may not be conditionally called.

Defaults avoid undefined initial values. Subscription ordering matters: don't assume
a newly mounted watcher receives every earlier update. Read current values explicitly
when a workflow requires a snapshot plus future subscription. Upstream descriptions
of initial precedence/order have evolved; verify installed behavior for late watchers.

exact matching is version-sensitive. In v7.81+ exact subscribers react to their own
path and ancestor replacement, but not nested-child writes. A whole-object subscriber
may need exact:false. useWatch/useFormState default false; recent useController true.

## Side effects

```tsx
useEffect(() => subscribe({
  name: 'profile',
  formState: { values: true },
  callback: ({ values }) => persistDraft(values.profile),
}), [subscribe, persistDraft])
```

This fragment assumes a stable approved draft writer. Select values:true explicitly;
selecting errors alone does not notify every value change. Return the unsubscribe
function and cancel pending debounce timers on cleanup. Do not use a subscription
as a circular setValue/reset pipeline; update dependent fields through intentional
handlers/effects and verify supported behavior in the installed release.
Debounce expensive persistence, filter fields, and handle request ordering/errors.

watch(callback) is deprecated in v7 and removed in v8 beta; use subscribe for that
purpose. Avoid useEffect dependencies on watch() result objects as a change detector.

## Snapshot reads

getValues doesn't validate or subscribe, and reads raw field values rather than
resolver-transformed output. Do not mutate returned nested objects. Dirty/touched
filters require a sufficiently recent release and don't define backend deletion or
array patch semantics. Use useWatch for displayed values. With React Compiler,
prefer subscription hooks over memoized imperative reads during render.
