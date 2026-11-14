# Error Storage, Rendering, and Backend Feedback

Sources: [setError](https://react-hook-form.com/docs/useform/seterror),
[clearErrors](https://react-hook-form.com/docs/useform/clearerrors),
[getErrors](https://react-hook-form.com/docs/useform/geterrors),
[ErrorMessage](https://react-hook-form.com/docs/useformstate/errormessage),
[server errors](https://react-hook-form.com/advanced-usage/server-errors),
[messages](https://react-hook-form.com/advanced-usage/error-messages).

## Shape and ownership

Read reactive errors from formState.errors/useFormState. Nested registered paths
produce nested objects: errors.address?.city?.message. Array rule errors can live
at errors.items?.root; recent form-level validate uses errors.form; request-wide
errors belong under root.server or another root key.

Give rules/schema failures useful messages. required:true alone creates an error
without necessarily supplying display text. criteriaMode:all populates types for
multiple failures if the validator supports it; it is not validation timing.

## Imperative operations

- setError(name, { type, message, types? }, { shouldFocus? }) sets one error per call.
  Map multiple backend errors in a loop over allowed known field paths.
- A manual error is not a persistent validation rule. Registered errors may clear
  on successful validation; root errors clear on subsequent submission. Put checks
  that must block every submit into the validator.
- shouldFocus needs a mounted, enabled focusable ref. For wizard/virtual rows,
  activate the owning section first and focus after mounting.
- clearErrors(path/paths/no argument) clears stored errors, including descendants
  of a parent path, without changing rules or recalculating isValid. Use trigger
  for validation, not to pretend clearing makes invalid data valid.
- getErrors (v7.86+) is a read-only non-reactive snapshot; it does not validate.
  Use it after an awaited operation in a handler, not as reactive error UI.

## Backend mapping

Check transport status and response shape; fetch does not reject for ordinary HTTP
error statuses. Map known field failures with type:'server'; unknown fields or
non-field failures need visible root feedback. Avoid casting arbitrary response
strings into FieldPath without runtime checking. Let users retry; don't permanently
disable the only submit button solely because a stale manual error exists.

Keep externally supplied useForm({ errors }) objects reference-stable. Avoid showing
stale errors from an earlier request for a different record/submitted value. Await
request work and handle both expected validation failures and network exceptions.

## ErrorMessage version split

The current page documents ErrorMessage from react-hook-form since v7.88, taking
name and optional control (or context), as/render. Older tutorials use the separate
@hookform/error-message package and a different errors prop contract. Check installed
exports before choosing an import; do not mix the APIs or install the old helper
automatically. Native JSX error rendering works without either helper.

Current as wraps text only; use render for id, className, aria connections and alert
markup. Use [accessibility](accessibility.md) for announcement/focus strategy rather
than turning every on-change validation message into an interrupting alert.
