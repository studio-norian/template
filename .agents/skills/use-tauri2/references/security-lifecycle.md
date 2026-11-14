# Security Lifecycle and Ecosystem

Sources: [security](https://v2.tauri.app/security/),
[lifecycle threats](https://v2.tauri.app/security/lifecycle/),
[ecosystem](https://v2.tauri.app/security/ecosystem/),
[future work](https://v2.tauri.app/security/future/).

Apply this reference when designing/reviewing a security boundary, dependency change,
or release path. Focus the review on the requested feature and actual data flow.

## Model the relevant boundaries

- Development: build tooling, scripts, dependencies, developer credentials and machines.
- Build: generated frontend/native artifacts, dependency resolution, CI inputs/secrets.
- Distribution: signing identities, installers, update keys, endpoints and release metadata.
- Runtime: untrusted renderer/content, IPC, native inputs, filesystem/network scopes,
  OS permissions and WebView vulnerabilities.

Rust memory safety helps with certain defect classes; it does not enforce path
authorization, protect a hardcoded secret, or make a broad shell command safe.
Capabilities constrain exposed frontend access, not arbitrary privileged Rust code.
OS sandboxing and Tauri capabilities are also different systems.

## Operational review

1. Identify input origin and which native operation it can trigger.
2. Keep parsing/validation and resource authorization at the receiving boundary.
3. Review effective permissions/scopes and explicitly exposed remote origins.
4. Keep credentials out of frontend bundles, logs, fixtures, and release metadata.
5. Preserve dependency locks and inspect relevant advisories/audit results when
   updating components; audit availability is not proof that application code is safe.
6. Verify denied/out-of-scope behavior where the boundary changed.

Tauri core and plugins have different maintainers/support histories. Check a plugin's
source, release compatibility, platform coverage, and permission surface. Official
status does not mean every API is supported on every OS or appropriate for every app.

## Release trust

OS code signing, Apple notarization, store review, transport TLS, and updater artifact
signatures solve different problems. Preserve private keys and identity continuity;
do not regenerate them just because a build machine cannot find the configured key.
An unsigned/dev build is not a substitute for testing the installed signed artifact.

Follow the upstream security reporting policy for an actual vulnerability report;
ordinary debugging does not require publishing diagnostic data or creating an issue.
The site's future-work page describes planned mitigations; do not present those as
implemented guarantees. See [distribution](distribution.md) and [updater](updater.md).
