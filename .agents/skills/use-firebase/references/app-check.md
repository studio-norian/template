# App Check and Attestation

Sources: [overview](https://firebase.google.com/docs/app-check),
[Web Enterprise provider](https://firebase.google.com/docs/app-check/web/recaptcha-enterprise-provider),
[debug provider](https://firebase.google.com/docs/app-check/web/debug-provider),
[custom provider](https://firebase.google.com/docs/app-check/web/custom-provider),
[custom backend](https://firebase.google.com/docs/app-check/custom-resource-backend).

App Check attests the app/device environment; Auth identifies a user, and rules/IAM
authorize operations. None replaces the others. A valid App Check token does not
mean the user may access another user's record.

## Implementation workflow

1. Check product/platform support and choose a provider: reCAPTCHA Enterprise for
   supported web clients, native attestation for supported native SDKs, or a genuinely
   implemented custom provider. Do not assume custom Tauri origins support reCAPTCHA.
2. Register apps and provider settings in the correct Firebase project.
3. Initialize App Check early, before requests to protected products; configure token
   auto-refresh according to the SDK and app lifecycle.
4. Inspect request metrics and test all deployed app variants before enabling service
   enforcement. An enabled service can reject old/unregistered app versions.
5. Verify missing/invalid token, refresh failures, clock/network issues and retry UX.

## Development

Use the debug provider only in development/CI and register its debug token through
the supported configuration. Do not commit tokens or build debug mode into a release.
An emulator test does not prove production attestation or domain compatibility.

## Custom backend

Obtain a token through the client API, send it over HTTPS in the documented App Check
header and verify it server-side with Admin. Verify Firebase Auth separately when user
identity matters. Inspect replay-protection/token-consumption support, costs and
limitations before depending on one-time use. Custom provider signing secrets must
stay on a trusted service, never in the desktop application.

If attestation fails, diagnose provider domain/key/project/environment first. Disabling
all enforcement is not a substitute for a supported production integration.
