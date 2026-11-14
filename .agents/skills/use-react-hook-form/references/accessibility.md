# Accessible Fields, Errors, and Focus

Sources: [accessibility](https://react-hook-form.com/advanced-usage/accessibility),
[setFocus](https://react-hook-form.com/docs/useform/setfocus).

## Field markup

- Use visible label/htmlFor/id connections, with IDs unique across forms/array rows.
  A placeholder isn't a label. Group related radios/checkboxes with fieldset/legend.
- Connect hint and error IDs through aria-describedby; add the error ID only while
  it exists. aria-invalid reflects the displayed validation failure.
- Write useful instructions and messages; don't rely only on color. Provide relevant
  autocomplete, inputMode and native type without treating them as domain validation.
- Choose one validation presentation: custom messages often use noValidate on the
  native form; native validation has a different setup and browser feedback.

## Focus strategy

Default shouldFocusError moves focus to the first invalid registered input. Ensure
register.ref/field.ref reaches a mounted, enabled focusable control. For a large form,
an error summary may be preferable: disable automatic error focus, focus the summary
after failed submit, and make its links reveal/focus each field.

setFocus(name, { shouldSelect? }) calls the registered ref. Don't call it immediately
after reset in the same stack while references are being rebuilt. For hidden wizard
steps, collapsed sections and virtual rows, reveal/mount before focusing. Use lifecycle
coordination rather than arbitrary sleep delays.

Avoid moving focus repeatedly as users correct a field. Keep keyboard order, Enter
submission and non-submit button types deliberate. Disabled controls cannot generally
receive focus; readOnly may fit editable-data retention better where supported.

## Announcements and verification

Use alert/live feedback for newly introduced actionable failures, especially request
errors. Avoid a barrage of simultaneous alerts or interruptions on every keystroke;
a focused summary can replace repeated inline alerts. Pending/success status should
be perceivable without discarding the user's location unexpectedly.

Test by keyboard, query fields by accessible role/name, inspect aria-describedby and
aria-invalid, and verify the actual focused element after failure. For complex controls
or a requested accessibility audit, exercise a screen reader on the target platform.
Automated checks find some markup problems but cannot establish message quality or
native WebView screen-reader behavior by themselves.
