# Framework, UI Library, and Native Integrations

Sources: [integrations](https://react-hook-form.com/integrations),
[Next.js](https://react-hook-form.com/integrations/nextjs),
[React 19](https://react-hook-form.com/integrations/react-19),
[Server Actions](https://react-hook-form.com/advanced-usage/server-actions),
[shadcn/ui](https://react-hook-form.com/integrations/shadcn-ui),
[React Native setup](https://react-hook-form.com/get-started#ReactNative).

## Next.js and this starter

useForm/context hooks belong in a Client Component. Client Components can still be
prerendered: avoid browser storage, DOM or native calls at module evaluation/render.
Load use-nextjs and the relevant installed docs before modifying Next.js application code.

This repository exports out/ for Tauri with no Next.js server. Use handleSubmit with
the existing native command or an explicitly chosen remote endpoint. Do not copy the
site's Server Actions or app/api examples into a static export and expect them to run.
The native/remote boundary validates inputs again. Browser preview and Tauri runtime
may need different availability/error handling; load use-tauri2 for actual native work.

## Server-hosted React 19 workflows

Where the deployment supports Server Actions, distinguish RHF validation/state from
React action pending/result state. Function action support in RHF Form is recent
and the component remains documented beta. See [submission](submission.md).

With handleSubmit + useActionState, dispatch inside the supported transition/action
context so React tracks isPending. A dispatch that doesn't return the action promise
cannot be treated as pending work tracked solely by RHF isSubmitting. Decide which
pending state owns UI. Map typed returned errors using stable useForm errors or setError.

A manually intercepted handleSubmit workflow requires JavaScript. For progressive
enhancement use a compatible native/framework action and verify pre-hydration behavior.
FormData and a plain typed object are different action contracts. Validate/authorize
at the server and map expected failures back to the form.

## UI libraries

For this project use Mantine inputs, RHF ownership and zodResolver. Use register for
compatible native event/ref inputs and Controller/useController for value-driven
Select/NumberInput/Checkbox adapters; map null/empty/checked explicitly. Do not spread
field blindly where onChange emits a different value/event contract. Error focus needs
the actual input ref. Use generated Specta input types as the wire boundary and await
Query mutateAsync inside submission; catch failure and preserve the draft.

The following libraries are ecosystem reference material, not alternate project defaults.

shadcn's commonly documented Form is a context wrapper, not RHF's submission Form.
Inspect the actual generated components; don't assume every library/version uses the
same wrapper. FormField often wraps Controller. Map value/checked/onValueChange/
onCheckedChange/ref explicitly, and keep label/description/error connections intact.
For MUI/AntD/React-Select/custom editors follow [controlled inputs](controlled.md).
Schema/UI packages in examples are optional dependencies, subject to project rules.

## React Native

Use Controller/useController to connect TextInput value, onChangeText and onBlur,
plus the native focus ref. Buttons call handleSubmit(handler) through onPress; there
is no browser form submit event or native constraint-validation UI. Switches/pickers
need their native value/event props. Headless Form is an optional version-sensitive
alternative. Use native accessibility labels, keyboard behavior and native testing
tools. React Native is distinct from Tauri mobile's WebView-based HTML interface.
