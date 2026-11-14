# handleSubmit and the Form Component

Sources: [handleSubmit](https://react-hook-form.com/docs/useform/handlesubmit),
[Form](https://react-hook-form.com/docs/useform/form).

## Plain form and handleSubmit

Use `<form onSubmit={handleSubmit(onValid, onInvalid)}>`: it returns the handler;
an arrow that only creates that handler never executes it. For imperative submission
call the returned function. Use native form/id association for an external submit
button when appropriate. Non-submit buttons need type="button".

Validation gates onValid. onInvalid receives field errors; render them or reveal the
section that owns them. With a resolver, onValid receives parsed output, not necessarily
the same values getValues returns. Disabled fields may be undefined/omitted; readOnly
is different. Verify actual payload, especially with controlled/non-native inputs.

Await or return the persistence promise so isSubmitting tracks it. Catch errors and
map them to UI: handleSubmit does not swallow exceptions or create a user-facing
message automatically. It also does not prevent concurrent submits; use pending
UI/guards appropriate to the app. Check backend success rather than interpreting
a resolved fetch as successful storage. Apply baseline/reset after confirmed success.

Keep one native form per DOM subtree; nested forms are invalid. Portal submit events
can still bubble through React's tree, so isolate independent modal form behavior.

## Optional Form component (documented beta)

Form wraps validation, serialization and request behavior. It is distinct from
FormProvider, a shadcn Form wrapper, and the native form element. Check installed
version: basic Form exists since v7.44, function action support since v7.84.

1. Validate; client failures populate errors and do not call request callbacks.
2. Invoke onSubmit with `{ data, event, method, formData, formDataJson }` and await it.
3. If action is a URL, send the request; if a function, invoke it with FormData.
   Without action, only the custom onSubmit runs.
4. Track pending state and request outcome; request failures use errors.root.server.

Choose action or a custom request in onSubmit, not both unintentionally. Changing an
onSubmit local variable does not rewrite the automatic action payload; prefer plain
handleSubmit for custom transforms, retries, cancellation or multi-request workflows.

URL actions support post/put/delete, headers and validateStatus (2xx by default).
onSuccess handles accepted URL responses; function actions do not call it. onError
handles request/action failure, not validation failures; an onSubmit exception is
not automatically handled as a request failure. Headless render exposes submit,
useful for React Native without an HTML form.

## Serialization and progressive behavior

Default body is FormData. JSON uses encType/Content-Type application/json. The guide
also documents URLSearchParams and text/plain, with files represented only by names
in those encodings. Multipart needs the browser-generated boundary; do not manually
set a multipart Content-Type header. Nested fields use dotted keys; FileList appends
multiple files under one key. Verify the server's parser contract.

Convert Date/custom classes to an explicit wire format. Progressive attributes/native
actions can support pre-hydration behavior in a compatible framework; they do not
make Server Actions available in this static Tauri starter. See [integrations](integrations.md).
