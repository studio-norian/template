# Cloud Messaging and Web Push

Sources: [Web client](https://firebase.google.com/docs/cloud-messaging/js/client),
[receive](https://firebase.google.com/docs/cloud-messaging/js/receive),
[send](https://firebase.google.com/docs/cloud-messaging/send/admin-sdk),
[token management](https://firebase.google.com/docs/cloud-messaging/manage-tokens).

## Capability gate

Web FCM requires a supported browser, Push API, service workers and secure origin.
Use the SDK's support check and handle denied/default permission separately. Ask for
notification permission through an intentional user action. A Tauri notification
plugin displays local notifications; it does not supply an FCM transport or web push.

## Client workflow

1. Configure the correct Firebase Web app and VAPID public key.
2. Register a service worker with the intended scope; pass its registration to getToken
   or provide the documented default worker file. Check deployment paths and caching.
3. Obtain the registration token after permission/support checks and register it with
   an authenticated backend, associated with the intended user/device installation.
4. Handle foreground messages through onMessage and background messages in the worker.
   Avoid duplicate display when a notification payload is automatically displayed.
5. Handle token rotation, logout, invalid-token cleanup and permission revocation.

Do not assume deleting a local token removes backend associations. Update both
deliberately. Topic subscription and arbitrary recipient sends belong on a trusted
server. Possession of a registration token is not proof of user identity.

## Send and display

Use Admin SDK or HTTP v1 with trusted credentials; never embed a server key in the
client. Validate recipient authorization and bound sends. Choose notification versus
data payloads, TTL, collapse behavior and platform options intentionally. Delivery
and ordering are not guaranteed application synchronization; re-fetch authoritative
records after a notification rather than treating it as a durable event log.

Validate notification action URLs against allowed routes/origins before navigation.
Test foreground/background/closed states, unsupported browser, revoked permission,
stale token, duplicate messages and authenticated recipient changes.
