# Typed Events, Channels and Lifetime

Source: [events/channels](https://specta.dev/docs/tauri-specta),
[Event API](https://docs.rs/tauri-specta/2.0.0-rc.29/tauri_specta/trait.Event.html).

## Events

Enable the derive feature, derive Event alongside Type and appropriate Serde/Clone
traits, and register with collect_events on the same builder as commands. Mount events
in Tauri setup before using the typed Rust event methods. Keep the Event trait in scope
for emit/listen helper methods.

```rust
use tauri_specta::Event;

#[derive(Clone, serde::Serialize, serde::Deserialize, specta::Type, Event)]
struct DownloadProgress { percent: u32 }
```

Register using `.events(tauri_specta::collect_events![DownloadProgress])`; the frontend
then uses the actual generated `events.downloadProgress.listen` API. Inspect targeting
options for global/window-specific delivery; a global event is not a private response.

Listener acquisition is asynchronous. React cleanup may run before it resolves:

```tsx
useEffect(() => {
  let disposed = false;
  let stop: (() => void) | undefined;
  events.downloadProgress.listen(({ payload }) => {
    if (!disposed) setPercent(payload.percent);
  }).then((unlisten) => {
    if (disposed) unlisten();
    else stop = unlisten;
  }).catch((error: unknown) => {
    if (!disposed) reportListenerError(error);
  });
  return () => { disposed = true; stop?.(); };
}, []);
```

This lifecycle fragment assumes imported useEffect/events and stable state/error
callbacks. Scope dependencies to actual callback/operation identity in the application.
Handle listener failure visibly when it matters. Do not add an async effect callback
whose returned Promise React cannot use as cleanup.

## Channels

Use tauri::ipc::Channel<T> for command-associated streaming. Current integration
requires channels as direct arguments/returns, not nested struct/event fields.
Create Channel<T> from @tauri-apps/api/core, set onmessage, and pass it to the generated
command. Register the command before export. The payload type should come from the
generated contract when custom, not an independently maintained duplicate interface.

Events/channels are not durable history. If progress/status must survive reconnect,
provide an authoritative status query. For concurrent work include an operation ID;
don't apply every progress event to the currently visible job. Unlistening or dropping
a UI callback does not cancel native work. Define an explicit cancellation command
and native lifecycle when cancellation is a product requirement.
