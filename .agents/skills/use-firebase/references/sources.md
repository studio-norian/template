# Official Sources, Coverage and Evidence

## Provenance

Authored in English as task-oriented synthesis of official documentation reviewed on
2026-11-13. Firebase's [documentation inventory](https://firebase.google.com/docs/llms.txt)
and product-specific inventories route to current guide/API pages. Most guide URLs
also provide a .md.txt representation for focused reading. Linked topic guides are
the authoritative source for exact signatures, limits, support and prerequisites.

This skill is broad product/workflow coverage, not a claim to reproduce every guide,
API symbol, language or extension. Web/TypeScript and this starter's static/Tauri
integration receive detailed workflows; native-only products have platform routing.

## Coverage map

| Official family | Local guide(s) |
| --- | --- |
| Fundamentals, projects, Web, SDK releases and environments | products.md, setup.md, runtime.md, migration.md |
| Authentication Web and Admin | auth.md, auth-providers.md, admin.md |
| Firestore model/Core queries/writes/indexes | firestore-model.md, firestore-queries.md, firestore-writes.md |
| Enterprise/Native modes and Pipelines | firestore-model.md, firestore-queries.md |
| Listeners, persistence and presence | realtime-offline.md, realtime-database.md |
| Realtime Database | realtime-database.md, rules.md |
| SQL Connect (formerly Data Connect) | sql-connect.md |
| Cloud Storage | storage.md, rules.md |
| Security Rules and App Check | rules.md, app-check.md, emulators.md |
| Functions/Admin/trusted execution | functions.md, admin.md |
| Emulator Suite, tests and CLI | emulators.md, verification.md, deployment.md |
| Hosting and App Hosting | hosting.md, app-hosting.md |
| Messaging and engagement | messaging.md, remote-config.md, native-products.md |
| Analytics, Performance Monitoring and operational monitoring | observability.md, operations.md |
| Firebase AI Logic and Genkit | ai.md |
| Extensions and publisher workflows | extensions.md |
| Crashlytics, Test Lab, App Distribution, In-App Messaging | native-products.md |
| Billing, capacity, backup and recovery | operations.md |
| Studio/AI tooling and retired products | migration.md |
| Project-specific library ownership | integration.md; shared project playbook |

## Version-sensitive findings

Web setup/Firestore quickstart examples used JS 13.3.0 at review time. No Firebase
dependency was installed by authoring this skill. Resolve actual dependencies before
writing code and choose exact compatible versions under project rules.

SQL Connect names differ from package/CLI identifiers. Firebase AI Logic supersedes
older Vertex AI client naming. Firestore's edition affects indexing, cost and Pipeline
support. Web Performance and Extensions were marked beta in consulted overviews.
Native platform products must not be presented as universal Web SDK features.

Some official pages contain stale introductory text, mismatched older examples or
AI installation prompts. Prefer explicit dated retirement notices, installed exports
and version-matched reference APIs over copying examples mechanically. See
[migration](migration.md) for Dynamic Links/Studio notices.

## Verification boundaries

Local resource validation establishes metadata/link/index consistency. HTTP checks
establish that linked sources respond, not that every example is semantically correct.
Authoring does not provision Firebase, deploy rules, run emulator scenarios or prove
Tauri compatibility. The example initialization, rules and Hosting config are teaching
artifacts; verify them against actual feature configuration during implementation.

Project integration guidance is derived from root AGENTS.md and the shared playbook,
not a claim that Firebase officially documents React Hook Form/Zustand/Tauri ownership.
