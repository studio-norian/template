# Firebase App Hosting for Dynamic Web Apps

Sources: [overview](https://firebase.google.com/docs/app-hosting),
[get started](https://firebase.google.com/docs/app-hosting/get-started),
[configuration](https://firebase.google.com/docs/app-hosting/configure),
[frameworks](https://firebase.google.com/docs/app-hosting/frameworks-tooling).

App Hosting builds supported framework apps using Cloud Build, runs them on Cloud Run
and serves through managed routing/CDN infrastructure. It can host dynamic Next.js,
but is not the runtime of this starter's embedded static Tauri frontend.

## Workflow

1. Establish a separately hosted web target and verify supported framework/version,
   runtime, build output and package manager. Do not remove static export merely to
   satisfy a generic App Hosting tutorial.
2. Select project, billing, region, repository root, backend and deployment branch.
   Understand the selected rollout trigger; pushes may automatically publish releases.
3. Configure apphosting.yaml environment values and run options. Distinguish BUILD
   and RUNTIME availability. NEXT_PUBLIC values still become public build artifacts.
   Check console overrides: current docs give console-set values precedence over
   apphosting.yaml. Inspect effective configuration, not only the repository file.
4. Bind secrets through the supported Secret Manager integration and service identity;
   do not expose Admin imports to client modules.
5. Verify build logs, health, actual SSR request behavior, Auth boundaries and caching.
6. Exercise a rollback and confirm the old app remains compatible with current backend
   schemas/operations. App rollback is not data rollback.

## Rendering and caching

Load use-nextjs and its installed documentation for SSR/session/API behavior. End-user
FirebaseServerApp and Admin SDK have different privilege/lifecycle semantics. Scope
private responses by identity and avoid placing user-specific data in shared caches.
Streaming, timeouts and regional latency need end-to-end checks through the deployed
proxy/CDN, not only localhost.

Use ordinary Hosting for purely static artifacts unless the actual requirements call
for dynamic hosting. Skill coverage does not select or provision App Hosting for this
repository. Verify current pricing, framework adapters and rollback capabilities in
the linked guides before changing infrastructure.
