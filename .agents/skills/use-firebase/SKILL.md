---
name: use-firebase
description: Build, explain, debug, test and migrate Firebase integrations. Use for Web SDK setup, Auth, Firestore, Realtime Database, SQL Connect, Storage, Security Rules, App Check, Admin SDK, Functions, emulators, Hosting/App Hosting, messaging, Remote Config, analytics, AI Logic/Genkit, operations and Next.js static-export/Tauri integration.
---

# Use Firebase

## Responsibility

Own Firebase client and service integration. For a local-only store use use-zustand.

**Acceptance.** Test authorized access and expected denial against emulators before any deployment.

## Purpose and Scope

Implement Firebase features from official product documentation with explicit SDK,
identity, authorization, data ownership, runtime and deployment boundaries. References
cover the product families and route native-only and advanced features to their
platform guides. This is an operational synthesis, not a copy of every API symbol.

## Inputs and Prerequisites

Check `config/capabilities.json`, the SDK, provider, rules and npm scripts. If omitted, distinguish adding the integration from configuring an existing client. Never assume a cloud target.

Inspect manifests/lockfiles, existing initialization, Firebase project/app/database
IDs, regions, edition, providers, rules, indexes, firebase.json, CLI targets and
emulator configuration. Establish the requested behavior and actual target runtime.
Ask for missing resource/ownership decisions when they affect implementation.
Skill availability does not install Firebase or configure a cloud project.

For [push notifications](../../../docs/notifications.md), check `notifications` and `firebase` independently. The messaging SDK can be installed without the full Firebase provider. Verify the selected anonymous or signed-in identity, Web and Android FCM configuration and the separate Admin sender in `push-server/`. Keep sender credentials outside public builds. Test the offline contracts before testing delivery with an authorized staging project. Apple delivery uses APNs directly.

## Reference Routing

Start at [index](references/index.md), then load only the required topic guides.
Use [sources](references/sources.md) for source provenance and version-sensitive
changes. Read [integration](references/integration.md) when crossing React, Query,
form or native boundaries. Paths here are skill-relative; CLI paths are project-root
relative unless a separate backend working directory is stated.

## Workflow

1. **Inspect:** identify client Web SDK versus trusted Admin/server runtime. A
   distributed desktop binary is a client, including its Rust code.
2. **Select:** choose products from access/query requirements, not familiarity.
   Document database edition, region, identity ownership and offline expectations.
3. **Initialize:** use modular imports and a deliberate app/service singleton.
   Connect emulators before operations; keep build-time rendering deterministic.
4. **Model and authorize:** design paths, queries and authorization together. Validate
   boundary inputs; deploy appropriate rules/indexes or backend authorization.
5. **Implement:** expose operations through a small service layer, clean up listeners,
   scope cache keys by identity/project and reconcile canonical server results.
6. **Verify:** use [emulators](references/emulators.md) and
   [verification](references/verification.md) for meaningful allowed/denied, failure,
   account-change and lifecycle scenarios. Check supported platforms explicitly.
7. **Deliver:** use [deployment](references/deployment.md) for requested deployments;
   report files, targets, actual checks and remaining runtime verification.

## Expected Output and Completion

Produce the requested code/configuration or diagnosis with exact resource ownership,
setup prerequisites and commands. Include rules/indexes/generated connector artifacts
when the feature requires them. Keep installed, locally tested and deployed status
distinct. Do not claim emulator success proves production IAM, billing or WebView support.

## Failure and Recovery

- Permission denied: inspect project, authenticated identity, rule match/query shape,
  claims, App Check and IAM according to the SDK boundary; do not open all rules.
- Duplicate initialization/listeners: inspect app naming, HMR and effect cleanup.
- Stale or cross-account data: detach old listeners, invalidate operation identity,
  remove identity-scoped caches and inspect Firebase persistence separately.
- Browser success/native failure: verify origin, provider restrictions, storage,
  networking and platform APIs with [runtime](references/runtime.md).
- Missing export or changed syntax: inspect installed types and release notes;
  distinguish compat, modular, Admin and edition-specific APIs.

## Examples

- “Add private synced notes”: setup + Auth + Firestore model/queries/writes + rules,
  then integration and emulator verification; use Query/RHF/Zod companion skills.
- “Google login fails in desktop”: Auth providers + runtime + troubleshooting;
  establish a supported external-browser credential flow rather than assuming popup.
- “Deploy a relational backend”: SQL Connect + authorization + deployment; generate
  connector SDKs and verify schema changes and operation access before rollout.
