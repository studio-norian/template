# Trusted Admin SDK, Tokens and Authorization

Sources: [Admin setup](https://firebase.google.com/docs/admin/setup),
[ID token verification](https://firebase.google.com/docs/auth/admin/verify-id-tokens),
[custom claims](https://firebase.google.com/docs/auth/admin/custom-claims),
[sessions](https://firebase.google.com/docs/auth/admin/manage-sessions),
[session cookies](https://firebase.google.com/docs/auth/admin/manage-cookies).

## Trust boundary

Admin SDK/server libraries run in a trusted service, using Application Default
Credentials/workload identity where supported and least-privilege service accounts.
Never ship service-account credentials in a web or desktop binary. An admin UI is
still a client and must invoke an authenticated, authorized backend.

Firestore server access bypasses Firebase Security Rules and uses IAM. Admin access
to other products similarly needs product-specific privilege evaluation. Test the
backend's authorization separately from client rule tests.

## Request workflow

1. Receive a Firebase client ID token over HTTPS, not a client-supplied UID as proof.
2. Use the Admin verification API; confirm the intended project/audience and tenant
   as applicable. Decoding a JWT without signature checks is not verification.
3. Decide whether revoked-token/disabled-user checks are required; default token
   verification does not automatically check revocation.
4. Authorize the verified user for the specific resource/action. Reject mismatched
   ownership even if the token itself is valid.
5. Validate inputs, bound queries and return stable error codes without credentials.

## Claims and user management

Set custom claims only on the trusted backend. Keep them small and authorization-
focused; profile data belongs in a datastore. Updated claims reach clients when a
new token is issued; arrange refresh when UX requires it. Claim APIs can replace
the existing claim map, so preserve intended existing values explicitly.

User disable/delete, refresh-token revocation and data deletion are different actions.
Design session termination and cleanup for all of them. Auth export/import needs
correct password hash parameters; test representative migrated sign-ins before rollout.

## Cookie sessions

Only a real server can issue/verify secure HttpOnly session cookies. Apply CSRF
protection and cookie attributes appropriate to the origin topology. Static Tauri
export does not provide this server. Do not copy SSR cookie recipes into client code.
