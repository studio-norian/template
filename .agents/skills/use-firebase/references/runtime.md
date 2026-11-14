# Next.js, Browser, SSR and Tauri Boundaries

Sources: [supported environments](https://firebase.google.com/docs/web/environments-js-sdk),
[SSR applications](https://firebase.google.com/docs/web/ssr-apps),
[Auth redirect practices](https://firebase.google.com/docs/auth/web/redirect-best-practices),
[FCM client](https://firebase.google.com/docs/cloud-messaging/js/client).

## This starter

Next.js statically exports out/ for Tauri. There is no runtime Next server, API route
or Server Action. Client Components can prerender: initialize browser-only services
after mount or inside a client-only service boundary; keep the initial UI deterministic.
Do not fetch private user records into the static build. Load use-nextjs before
changing rendering/routing and use-tauri2 before changing native runtime behavior.

| Concern | Required decision |
| --- | --- |
| Auth | Supported provider/origin, persistence and redirect/credential handoff. |
| Firestore cache | IndexedDB support, tab manager, shared-device policy and error fallback. |
| App Check | A provider usable by the target environment; debug is development-only. |
| FCM | Push API, supported service workers, HTTPS and permissions; do not assume WebView support. |
| Analytics/Remote Config | Browser capabilities and product support checks where available. |
| Networking | Actual endpoints/origins, CSP, CORS and platform transport behavior. |

## OAuth in desktop

Do not assume signInWithPopup/signInWithRedirect works on a custom Tauri origin.
Some providers prohibit embedded user agents. Establish a supported system-browser
flow with validated state, nonce/PKCE where applicable and an explicit credential
exchange/handoff. Opening an external URL alone does not sign the WebView in.
Only use provider credentials supported by Firebase's provider API, or a trusted
backend custom-token bridge that verifies the upstream identity. A deep link is
untrusted input, not evidence of authentication. Do not transport refresh tokens
in callback URLs. Test installed release behavior as well as localhost development.

## Real SSR is a different deployment

FirebaseServerApp carries end-user context in supported SSR workflows; it is not
Admin SDK and does not grant administrative access. Manage its request lifecycle,
Auth/App Check token propagation and release semantics using the official SSR guide.
Admin SDK belongs in trusted backend modules. Neither belongs in a client bundle.

## Native boundary

Compiled Rust is distributed client code, not a secret server. For native SDK use,
verify supported OS/SDK/plugin and implement the actual bridge; Specta generates
Rust IPC types but does not generate Firebase service contracts. Native networking
does not make unsupported provider policies or missing browser APIs disappear.
