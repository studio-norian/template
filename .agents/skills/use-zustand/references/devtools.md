# Redux DevTools Integration

Source: [devtools](https://zustand.docs.pmnd.rs/reference/middlewares/devtools),
[middleware typing](https://zustand.docs.pmnd.rs/learn/guides/advanced-typescript#using-middlewares).

devtools integrates a store with Redux DevTools without requiring Redux reducers.
Use it for action history, state inspection and time-travel diagnosis. The reference
calls for @redux-devtools/extension; check declarations and project dependency rules
for its type support. A working browser extension/compatible connector is also needed;
installing an npm package alone doesn't provide a panel in a Tauri WebView.

## Options and named updates

| Option | Purpose |
| --- | --- |
| name | DevTools connection label. |
| store | Distinguish participating stores in a connection. |
| enabled | Enable explicitly or follow documented development/production default. |
| anonymousActionType | Fallback label when an action name is absent. |
| actionsDenylist | Regex string/list filtered by the extension's display. |

Provide stable explicit names with the third argument, e.g.
`set(s => ({ count: s.count + 1 }), undefined, 'counter/increment')`.
undefined in the second position preserves replacement defaults. Don't pass true
just to reach the action-name parameter. Some newer versions infer names from stacks;
explicit names remain clearer and portable across builds. Namespace slice actions.

Compose devtools outermost where possible to preserve setState typing. Check exact
extension options in installed declarations for additional serialization/action features
rather than copying a main-branch feature into an older release.

## Debugging and cleanup

Select the intended connection/store in DevTools when only one is visible. Verify
updates use the instrumented store and aren't mutating a snapshot directly. Time
travel changes in-memory state; it doesn't undo a network/native side effect or
automatically make persisted history consistent. Keep application undo separate.

actionsDenylist filters the displayed timeline, but all matching actions are still
sent to the extension. It is not redaction. Choose enabled/serialization behavior
appropriate to the actual data rather than using display filtering to hide it.

When a dynamic store is disposed, call its supported devtools.cleanup() and remove
other owned subscriptions. The runtime API can depend on extension availability and
version; inspect whether it exists before calling it from optional instrumentation
cleanup. A globally shared live store should not be disconnected by one arbitrary
consumer's unmount. Measure application performance without debugging overhead.
