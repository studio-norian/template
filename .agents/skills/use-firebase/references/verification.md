# Verification and Troubleshooting

Sources: [Emulator Suite](https://firebase.google.com/docs/emulator-suite),
[rule tests](https://firebase.google.com/docs/rules/unit-tests),
[Web SDK guidance](https://firebase.google.com/docs/web/learn-more),
[Functions troubleshooting](https://firebase.google.com/docs/functions/faq-and-troubleshooting).

## Meaningful checks for implementation

1. Type-check/build the actual installed packages and rendering target. Inspect the
   client bundle for accidental server imports and verify deterministic static export.
2. Test allowed and denied resource access using client contexts against actual rules.
3. Exercise service success, invalid data, missing records and backend failure.
4. Verify first auth resolution, cancellation, sign-out and account/tenant switching.
5. Mount/unmount live views repeatedly; inspect listener counts and late callbacks.
6. Exercise offline/pending/reconnect/conflict behavior when the feature claims it.
7. Test configured production-only behavior: indexes, IAM, App Check, OAuth callback,
   deployed function region and real platform APIs.
8. For Tauri, distinguish browser preview, native dev and installed release evidence.

No JS test runner or Firebase project is configured merely by loading this skill.
Add meaningful test infrastructure when implementing the feature, not tests that
only repeat static documentation. Follow root verification rules for application edits.

## Fault isolation

| Symptom | Inspect |
| --- | --- |
| permission-denied | Project/database, resolved UID/tenant, claims, query shape, exact deployed rules and App Check; IAM for server access. |
| Failed precondition / index | Actual edition, composite indexes/readiness, offline persistence initialization and full error code. |
| Auth popup/redirect fails | Provider setup, authorized domain, callback URL, third-party storage, embedded-agent policy. |
| Old user's data flashes | Auth unresolved handling, key scoping, listener generation and persistent cache policy. |
| Duplicate rows/writes | Repeated effects, optimistic layering, retried addDoc, event idempotency. |
| Function not found | Region, project, name/codebase, deployment status and emulator selection. |
| Callable internal error | Server logs, input validation, unhandled exceptions and callable versus HTTP protocol. |
| Storage download failure | Object path, bucket, authorization, token URL semantics, CORS and billing. |
| FCM no delivery | Browser support, permission, worker scope, token freshness, payload and foreground/background handler. |
| Unexpected live traffic in test | Consistent project ID and every used product's emulator connection before first operation. |
| Cost/latency spike | Listener scope/count, reconnects, index scans, retry loops, egress and min instances. |

Capture stable error codes, SDK/CLI versions and relevant sanitized configuration.
Separate root cause from secondary failures. Do not erase data, disable authorization
or recreate projects as a generic troubleshooting step. Report observed verification
and remaining gaps precisely.
