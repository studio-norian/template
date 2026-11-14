# Verified Contracts and Evidence Rules

Read for unfamiliar/version-sensitive APIs, contradictory documentation or adapting
older examples. This guide records targeted implementation checks, not a claim that
every upstream API was audited. Sources are pinned to Mantine revision
`17172b23e8f1b7d201e4e77a3e1e58ba361858f9`; see [source record](sources.md).

## Resolve uncertainty before implementation

1. Identify the **actual installed package and version** from manifest/lockfile, then
   its exported type declarations and implementation when behavior is unclear.
2. Read that API's local official page and the relevant migration guide. The local
   snapshots describe the consulted site, not every earlier patch release.
3. If sources conflict, prefer evidence matching the installed version. A latest
   repository signature cannot justify using an export absent from the installation.
4. Distinguish declared type, runtime behavior, documentation prose and a demo's
   application choice. Record the reason for a compatibility branch when it matters.
5. Do not silence uncertainty with any, ts-ignore, speculative props or a package
   upgrade unrelated to the task. Ask for a dependency decision when required by
   project rules; otherwise use the supported installed API.

## Selection values: important correction to older Mantine assumptions

Sources: [Select implementation](https://github.com/mantinedev/mantine/blob/17172b23e8f1b7d201e4e77a3e1e58ba361858f9/packages/@mantine/core/src/components/Select/Select.tsx),
[MultiSelect implementation](https://github.com/mantinedev/mantine/blob/17172b23e8f1b7d201e4e77a3e1e58ba361858f9/packages/@mantine/core/src/components/MultiSelect/MultiSelect.tsx),
[Primitive type](https://github.com/mantinedev/mantine/blob/17172b23e8f1b7d201e4e77a3e1e58ba361858f9/packages/@mantine/core/src/core/utils/primitive/primitive.ts).

The inspected signatures are generic: `SelectProps<Value extends Primitive = string>`
has value/defaultValue of Value|null and onChange(value, option). MultiSelect uses
Value[]. Primitive includes string, number, boolean and bigint in this revision.
The Select page mixes newer primitive-value prose with older string-only descriptions.
String-only advice is therefore not a universal current API rule.

Prefer a homogeneous ID domain. Internal option lookup uses stringified keys; avoid
mixing 1 and '1' or true and 'true' as distinct IDs. bigint also needs deliberate
serialization (plain JSON cannot serialize it). Standard string IDs remain a useful
portable choice. Clearing Select yields null; MultiSelect clears to an empty array.
Neither should be modeled as an entire domain object passed directly as value.

## Validation output versus transformed output

Sources: [schemaResolver implementation](https://github.com/mantinedev/mantine/blob/17172b23e8f1b7d201e4e77a3e1e58ba361858f9/packages/@mantine/form/src/schema-resolver.ts),
[useForm implementation](https://github.com/mantinedev/mantine/blob/17172b23e8f1b7d201e4e77a3e1e58ba361858f9/packages/@mantine/form/src/use-form.ts).

schemaResolver reads Standard Schema issues and produces a field-error map. Successful
parsed/transformed output is not used as the submission payload. For example a schema
that trims a string may validate successfully while the draft still contains spaces.
Use transformValues or an explicit successful parse in the submit boundary when the
domain must receive normalized output. Verify both input and accepted output types.

By default the resolver returns a Promise even for a synchronous result. `{ sync: true }`
selects synchronous typing/output for sync schemas; it does not turn async refinements
into synchronous work. Do not opt into it merely to remove a TypeScript error.

useForm's submit handler applies transformValues to current values after validation
and tracks a returned Promise. In the inspected implementation the rejection is not
converted into a user-facing error; a finally callback resetting submitting isn't
error handling. Catch expected service failures inside the submit handler and display
them. Distinguish pending validation, pending save, rejected save and accepted data.
The inspected isValid path does not use the same validating tracker as validate;
do not assume form.validating covers every possible independent async check.

## Uncontrolled subscriptions are hooks

Source: [form watch implementation](https://github.com/mantinedev/mantine/blob/17172b23e8f1b7d201e4e77a3e1e58ba361858f9/packages/@mantine/form/src/hooks/use-form-watch/use-form-watch.ts).
useWatchValue subscribes using useSyncExternalStore. watch internally registers an
effect. Call both according to React's hook ordering rules. A getValues snapshot
does not establish a render subscription; useWatchValue does. Avoid mutating returned
objects in place or making callbacks write back to their own watched field endlessly.

## Other source-verified differences

- Fullscreen uses useFullscreenDocument/useFullscreenElement; mouse uses useMouse
  for a ref node and useMousePosition for document; mutation observer has a separate
  explicit-target hook. See [hooks](hooks.md) and pinned files in sources.
- useId's React-derived initial ID changes after mount in inspected code. It supports
  matching accessibility attributes, not durable entity IDs.
- useInputState's inspected handler reads checked for checkbox DOM events and value
  for other input events. Value-based components pass their value directly. Explicit
  component adapters are still needed when callbacks have additional domain meaning.
- The library snapshot (site 9.8) and Mantine UI examples (repository dependencies
  9.7.3) are separately versioned. Keep that distinction when copying a gallery pattern.

## Representative acceptance checks

Before relying on these contracts, verify the target task's relevant case: clear a
select; select a non-string ID if used; submit a transformed value; handle save failure;
change a watched conditional field; reset uncontrolled inputs; reorder a field list;
render/hydrate before reading browser state. Compile against real installed types.
Source inspection and static reference checks do not replace those runtime checks.
