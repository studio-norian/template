# Toolchain and Compatibility Notes

Read for setup, dependency upgrades or version-sensitive tooling. Do not maintain
a second live dependency table: manifests and lockfiles are the source of truth.

## Where versions come from

| Source | Meaning |
| --- | --- |
| `package.json` | Direct frontend/tooling pins, Node engine range and npm scripts. |
| `package-lock.json` | Exact resolved npm dependency tree. |
| `src-tauri/Cargo.toml` | Direct Rust dependencies, edition and minimum Rust version. |
| `src-tauri/Cargo.lock` | Exact resolved Rust dependency tree. |
| `.github/workflows/` | Node/Rust versions selected for hosted jobs. |
| Local CLI version output | Actual tools installed on the developer's machine. |

Paths above are project-root-relative. Keep direct dependency pins exact. The
development baseline is Node.js 24.15+ (24.x). The test toolchain requires the
Node engine range in `package.json`. Firebase's installed SDK requires Node 24.12+;
the repository uses Node 24.15+ (24.x) or 26+ and no longer declares Node 22 support.

Firestore's Node transport pins an older `@grpc/grpc-js`; the scoped override in
`package.json` selects patched 1.14.7 for GHSA-m9gg-hp2v-232j. It affects Node SDK/emulator
tests, not the browser transport. Recheck this override when upgrading Firebase.
Rust's declared minimum is 1.90; the verified local/CI baseline is 1.100.0. Native
SDK and target requirements are in [testing builds](build-distribution.md) and
[platform compatibility](platform-compatibility.md).

## Compatibility constraints

The following notes were checked on 2026-11-13. Recheck installed versions and
upstream compatibility before upgrades; these are not permanent version rules.

- React 19.3.1 satisfies Mantine 9.8's React 19.2+ peer requirement.
- i18next 27 is paired with react-i18next 18.
- ESLint remains on 9 because the current React/import/accessibility plugin peer
  ranges exclude 10. Do not force unsupported peers to upgrade it.
- TypeScript uses two packages: `@typescript/native` provides the TypeScript 7 CLI;
  `typescript` aliases `@typescript/typescript6` for compiler-API consumers.
  `typecheck` invokes the native CLI explicitly to avoid executable-name conflicts.
- The TypeScript tooling alias package is pinned to published 6.0.2 and exposes
  compiler API 6.0.3. The previous alias-package 6.0.3 pin was absent from the public
  registry. Package version and reported compiler API version are not interchangeable.
- Matching Tauri SQL/Log/Opener Rust and JavaScript versions are pinned. Installed
  SQL support does not mean the Items feature uses a database.

## Integration status

Firebase Web SDK and Firebase CLI are installed; see [Firebase setup](firebase.md).
On 2026-11-24, `npm audit --omit=dev` reports zero vulnerabilities after the scoped
gRPC override. The full install reports 20 moderate development-tool entries; these
are not a clean full audit. npm blocks unapproved optional install scripts, including
Firebase utility/protobuf tooling and re2; no blanket script approval was added.

### Known dependency audit finding

On 2026-11-13, `npm audit` reported seven moderate entries in the ESLint tooling
dependency chain, all rooted in minimatch globparts amplification
([GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249)).
`npm audit fix` did not resolve them: the latest typescript-eslint 8.72.2 still
requires minimatch 10, while the published fix is 11.0.1. No forced major override
is configured. Recheck upstream compatibility on the next tooling update; passing
the quality gate does not mean the dependency audit is clean.

### Installed integrations

Vitest, jsdom and React Testing Library are installed for unit/component tests.
Vite and its React plugin only transform tests; Next.js remains the application
bundler. See [unit testing](unit-testing.md). On 2026-11-18, npm audit reported
18 entries (6 moderate, 12 high), including picomatch ReDoS
([GHSA-fc5q-39xc-vjpf](https://github.com/advisories/GHSA-fc5q-39xc-vjpf)) in
lint/test dependency chains. No forced downgrade/override was applied. npm also
blocked the optional fsevents install script; the one-shot suite works without it.

The approved UI/state/form/localization libraries are installed; use
[stack integration](stack-integration.md) for ownership and runtime boundaries.
Mantine core/hooks are present; optional extensions are added only when needed.
Motion is installed for animations. Firebase and Specta skills supply guidance,
not preconfigured dependencies or cloud resources.

Use the relevant skill and installed framework documentation when changing an API.
For dependency changes, check peer ranges, static-export compatibility and target
platform support, then follow the [verification rules](../rules/verification.md).
