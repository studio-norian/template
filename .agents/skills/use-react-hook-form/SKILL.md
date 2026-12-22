---
name: use-react-hook-form
description: Build, explain, debug, test, and migrate React Hook Form forms. Use for useForm, registration, controlled inputs, validation and resolvers, errors, submission, resets, field arrays, subscriptions, context, lenses, TypeScript, accessibility, and framework integration.
---

# Use React Hook Form

## Responsibility

Own draft state and form interactions. Delegate parsing to use-zod.

**Acceptance.** Exercise invalid submission, correction, successful submit and reset.

## Purpose and Scope

Build forms with a deliberate value model, validation strategy, submission boundary,
and subscription layout. Diagnose behavior using the installed API contract rather
than assuming every example on the live website works with every v7 release.
References synthesize the official API, integrations, and advanced guides by topic.

## Inputs and Prerequisites

- Inspect project context/rules, manifests and lockfiles, existing form components,
  React/framework versions, schema libraries, UI adapters, and available checks.
- Establish installed `react-hook-form` version and versions of any resolvers,
  schema library, lenses, or error-message package. Read their exported types for
  exact signatures. The consulted site describes stable v7 and beta v8 separately.
- Determine form input shape, submitted output, initial data, conditional/array
  behavior, persistence boundary, and expected loading/error/success UX.
- Read root context/lockfiles for current installation status. Use the selected Zod
  resolver and Mantine inputs; see [application state](../../state/app.md).
  This project's Next.js UI is statically exported into Tauri;
  Server Actions and runtime Next.js API routes are unavailable in that deployment.

## Reference Routing

Start with [index](references/index.md), then load only relevant topics. For most
implementation work read [form setup](references/useform.md), [registration](references/registration.md),
and the applicable validation/submission reference. Consult [migration](references/migration.md)
before using recently introduced APIs. [Sources](references/sources.md) maps official pages.
Reference paths are skill-relative; application paths/commands are project-root-relative.

## Workflow

Preserve drafts after failure, announce the error and focus the first invalid control. Test pending, retry, cancellation and double submission.

1. **Inspect.** Identify form ownership, current defaults, registered names, controllers,
   resolver, submit handler, and the reproduction. Preserve unrelated work.
2. **Model.** Separate raw input values from parsed submission data. Choose defaults
   for every field, one validation owner, hidden-field retention, and saved baseline.
   Decide whether each input needs register or a controlled adapter.
3. **Implement.** Destructure name, ref, onChange and onBlur from each register call and pass them explicitly. Alias each ref for multiple fields. Accessing field.ref on the registration object during render can trigger react-hooks/refs. Add accessible labels and
   errors. Choose narrow subscriptions, explicit reset semantics, and one request
   owner. Await submission, handle failures, and preserve edits during async work.
4. **Integrate.** Validate again at the actual backend/native boundary. Follow the
   framework's installed docs for client/server boundaries; use this starter's
   existing native or approved remote boundary instead of a nonexistent local server.
5. **Verify.** Follow project checks. Exercise invalid and valid submission, pending
   and request failure, reset, focus, and changed conditional/array behavior. Add
   meaningful tests when warranted using existing tooling. Native calls need native
   verification; browser form behavior alone does not prove IPC works.
6. **Report.** State changed files, observable behavior, version assumptions, checks
   performed, and unresolved blockers. Distinguish type-checking from interaction tests.

## Expected Output

Deliver the requested form implementation, fix, migration, or source-grounded
explanation with correct field/value types and lifecycle behavior. Avoid importing
new schema, UI, persistence, or test libraries merely because a source example does.

## Verification and Completion

Check the actual submitted payload, validation messages, keyboard/focus behavior,
pending state, retry behavior, saved defaults, and cleanup relevant to the task.
For dynamic arrays verify add/remove/reorder; for edit forms verify refetch and
edits made during save. Compile against installed packages. Documentation-only
skill changes require resource validation, not an application build.

## Failure and Recovery

- Missing field/value: trace registration, shared control, disabled/unregistered state,
  schema stripping, and raw versus transformed values.
- Stale UI: inspect Proxy reads, subscription placement/order, and Compiler behavior.
- Lost edits: inspect values/reset effects, remounting keys, array operations and races.
- No submit: inspect errors, native validation, button type and handleSubmit wiring.
- Missing method/import: check minimum version and package exports before changing code.
- Schema/type mismatch: distinguish Input/Context/Output and actual resolver compatibility;
  do not hide the mismatch with `any` or a blind cast.

## Examples

- “Build an editable settings form”: choose defaults/loading, validate fields, await
  persistence, map failures, and test reset plus save-in-flight edits.
- “Rows lose values after reordering”: inspect field-array keys, ownership,
  shouldUnregister and row updates; verify the submitted data after reorder.
- “Change a button's color”: this skill is unnecessary unless form behavior is involved.
