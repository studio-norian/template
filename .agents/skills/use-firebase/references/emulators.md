# Emulator Suite and Deterministic Local Tests

Sources: [configuration](https://firebase.google.com/docs/emulator-suite/install_and_configure),
[Auth connection](https://firebase.google.com/docs/emulator-suite/connect_auth),
[Firestore connection](https://firebase.google.com/docs/emulator-suite/connect_firestore),
[rules tests](https://firebase.google.com/docs/rules/unit-tests).

## Setup

Inspect firebase-tools, Node and Java requirements for the installed CLI/emulator
versions; older general guides can list lower minima than newer product binaries.
Use an explicit demo-project ID for isolated tests and the same ID in SDKs, rules
tests and CLI. Demo projects have no real resources for accidental fallback access.
Configure actual rules paths; missing rule configuration can yield open emulators.

| Product | Client connection / typical default |
| --- | --- |
| Auth | connectAuthEmulator(auth, 'http://127.0.0.1:9099') |
| Firestore | connectFirestoreEmulator(db, '127.0.0.1', 8080) |
| RTDB | connectDatabaseEmulator(db, '127.0.0.1', 9000) |
| Storage | connectStorageEmulator(storage, '127.0.0.1', 9199) |
| Functions | connectFunctionsEmulator(functions, '127.0.0.1', 5001) |
| SQL Connect | connectDataConnectEmulator(connector, '127.0.0.1', 9399) |

Read configured ports instead of assuming defaults. Connect before any operation and
only once per initialized service. A device/container's localhost is not necessarily
the host machine. For Admin SDK emulator environment variables, follow product syntax;
some host variables require host:port without a URL scheme.

## Workflow

```sh
firebase emulators:start --project demo-notes --only auth,firestore,storage,functions
firebase emulators:exec --project demo-notes --only auth,firestore "npm run test:firebase"
```

These are example commands after configuring the corresponding emulators and a real
test:firebase script. This starter has no JS test runner configured by this skill.
Use versioned non-sensitive fixture imports/exports when needed; isolate concurrent
test identities, reset data and call test environment cleanup.

Rules tests use client SDK contexts. Admin fixtures bypass rules and must not serve
as proof that a client operation is allowed. Exercise actual client service wrappers
for successful writes, rejections, account changes and listener cleanup.

## Limits

Emulators do not fully reproduce production indexes, IAM, quotas, billing, provider
OAuth, App Check attestation or every event/runtime behavior. A service without a
running emulator can target real resources in a real project. External API calls from
Functions are still external unless deliberately stubbed. Inspect logs/targets before
interpreting success, and verify relevant production-only behavior separately.
