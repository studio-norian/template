# Product and SDK Selection

Sources: [products](https://firebase.google.com/docs),
[database comparison](https://firebase.google.com/docs/database/rtdb-vs-firestore),
[JS environments](https://firebase.google.com/docs/web/environments-js-sdk).

## Choose from requirements

| Need | Product / decision |
| --- | --- |
| Document-oriented records, indexed queries, realtime/offline clients | Firestore; select edition/mode explicitly. |
| JSON tree synchronization, simple queries, native presence primitives | Realtime Database; plan denormalization and bandwidth. |
| Relational PostgreSQL data and predefined typed operations | SQL Connect; schema/connectors own access and generated contracts. |
| Binary files | Cloud Storage; database stores metadata/references. |
| User identity | Authentication; resource access still needs authorization. |
| App attestation | App Check; complements identity, rules and IAM. |
| Privileged operations/events | Functions or another trusted backend with Admin SDK. |
| Static website | Hosting; can serve this starter's out directory. |
| Hosted dynamic framework | App Hosting; separate architecture from embedded static Tauri. |
| Push notifications | FCM on supported browser/native platforms. |
| Remote feature configuration | Remote Config; not a secrets or authorization store. |
| Model calls directly from supported clients | Firebase AI Logic. |
| Trusted orchestration, retrieval, tools and model workflows | Genkit deployed to a real backend. |

Choose one authoritative store for a record. Multiple databases require an explicit
synchronization and failure model; there is no cross-product atomic transaction.
An object upload plus database write needs compensation/reconciliation.

## Platform gate

Web imports do not supply native Android/Apple SDK integrations. Crashlytics,
Test Lab, App Distribution and In-App Messaging need their supported platform
workflows. Native SDK availability does not imply a ready-made Rust/Tauri plugin.
The JS supported-environment matrix does not explicitly certify every Tauri WebView.

## Completion

Record product, SDK, project/app/database identifiers, edition, region, read/write
shape, authority and offline requirements. Validate these against billing, available
regions and deployment model before selecting a version or generating configuration.
