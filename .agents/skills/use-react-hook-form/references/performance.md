# Subscription Performance, Compiler, and Virtualization

Sources: [isolation](https://react-hook-form.com/advanced-usage/isolating-subscriptions),
[provider performance](https://react-hook-form.com/advanced-usage/formprovider-performance),
[virtualized lists](https://react-hook-form.com/advanced-usage/virtualized-lists).

Measure the slow interaction before changing architecture: typing latency, validation
cost, expensive widgets, array remounts, parent renders and subscription scope.
Do not promise zero renders; React/context/parent behavior and validation affect them.

## Reduce avoidable work

- Prefer register for compatible uncontrolled inputs; use controlled adapters where needed.
- Move useWatch/useFormState into the component rendering that value/status. Calling
  them in the root does not isolate root rendering.
- Watch narrow paths, or compute a small derived value. Avoid watch() of the whole
  form just to display one field or run a side effect.
- Use getValues/getErrors for event-handler snapshots and subscribe for external
  effects. Debounce expensive side effects and dispose subscriptions/timers.
- Read Proxy state deliberately during render. Avoid a root errors subscription
  when each leaf can render its own errors.
- memo can reduce parent-driven work, but does not block context updates. Pass stable
  control/method props for a measured hot path; verify version-dependent method stability.
- Avoid mode:onChange when expensive validation on each keystroke isn't required.
  delayError isn't compute/network debouncing.
- Remove DevTools before benchmarking, because it observes broad state.

## React Compiler

In stable v7, imperative watch/read calls in render may be cached by the Compiler
and appear stale. Prefer useWatch/useFormState. Do not assume compiler support merely
because React 19 is installed. v8 beta changes read-method identities and context
patterns; consult [migration](migration.md) before changing effect dependencies or
adding compiler opt-outs. Verify the actual compiled application.

## Virtualized editable rows

Keep shouldUnregister:false so offscreen unmounted rows retain values. Supply complete
defaults and stable generated row keys. Built-in rules don't validate offscreen rows;
use schema/value-level validation for the complete payload.

Subscribe to each visible row's state locally and totals in a small derived component.
Use the chosen virtualizer's installed API (the current guide uses react-window 2).
On invalid submit, scroll/reveal the first invalid row, wait for it to mount, then
focus and announce errors. shouldFocusError cannot focus nonexistent DOM nodes.

Test editing, scrolling out/back, reorder/remove, reset, offscreen invalid data and
payload completeness. Don't install virtualization for a small ordinary form without
a demonstrated need and the project's dependency decision.
