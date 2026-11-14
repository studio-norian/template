# Conditional Fields, Wizards, and Drafts

Sources: [conditional fields](https://react-hook-form.com/advanced-usage/conditional-fields),
[multi-step forms](https://react-hook-form.com/advanced-usage/multi-step-forms).

## Decide hidden-field semantics

Use useWatch on the controlling field in a small component. Hiding with CSS keeps
the input mounted and its rules active. Unmounting defaults to retaining the value,
while built-in validation no longer checks that unmounted input. shouldUnregister:true
discards its registration/value; disabled typically omits its submitted value while
leaving the input present. Verify reset/default behavior when it is shown again.

A resolver validates stored values independently of DOM visibility. Express the
condition in the schema (discriminated union/conditional branch), including whether
irrelevant values are stripped, rejected or preserved. unregister doesn't rewrite
that schema. Match the backend condition too. Do not apply global unregister-on-unmount
to a wizard/virtualized field array that must preserve answers.

## Wizard architecture

| Shape | Workflow |
| --- | --- |
| One form, several visible steps | One useForm/provider, retained values; await trigger(currentStepPaths) before Next; final handleSubmit validates complete schema. |
| Separate route/form per step | Each step validates its slice and merges into an existing draft owner; last step validates/submits the full contract. |

Use an explicit typed field-to-step map so invalid submission/server errors can
open the correct step. Focus only after the target mounts. Back navigation may save
current incomplete values via getValues without forcing validation. Next/Back buttons
need type="button" unless intentionally submitting.

With built-in validation, never-mounted fields have no rules. Use a complete resolver
or deliberate per-step/full-payload validation for final submission. trigger can run
the whole schema even when updating only current-step errors; keep schema-level checks
and cross-step messages understandable.

## Draft lifecycle

Use the application's existing state/storage solution. The official example uses
little-state-machine/react-router; those are example dependencies, not requirements.
Filter persisted fields explicitly, excluding passwords/ephemeral tokens. Version and
validate restored data, associate it with the correct record/user, handle stale/corrupt
drafts and clear it only after confirmed completion or deliberate discard.

subscribe can persist changes without rerendering; clean up observers/timers and
guard request ordering for autosave. Browser storage access belongs after runtime
availability in a Client Component, not prerender/module evaluation. In Tauri,
native persistence requires its own runtime/error checks.

Verify backward navigation, refresh, incomplete restored draft, server rejection of
an earlier step, conditional branch switch, cancellation and final payload. Don't
claim draft persistence merely because it survives an ordinary component rerender.
