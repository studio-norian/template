---
name: use-app-security
description: "Review defensive controls for credentials, permissions, data boundaries and dependencies."
---

# Application Security

## Purpose and Scope

Review defensive controls for credentials, permissions, data boundaries and dependencies.

## Responsibility

Own cross-layer defensive review. Delegate service and WebView implementation to their specific owners.

**Acceptance.** Show the expected allowed behavior and a denied case using controlled fixtures.

## Inputs and Prerequisites

Identify assets, actors, untrusted input, exposed clients, release targets and the requested scope. Use sanitized samples. Avoid printing secrets.

## Reference Routing

Read [Tauri security](../use-tauri2/references/webview-security.md) for WebView policy, [Firebase](../use-firebase/SKILL.md) for service rules and [Zod](../use-zod/SKILL.md) for client inputs.

## Workflow

1. Map each data path to the authority that enforces access. Inspect public environment substitution and the exported bundle for accidental private inputs without printing values.
2. Validate inputs again at privileged boundaries. Constrain native commands, file targets, URL schemes and capability scopes to the required operations and windows.
3. Inspect CSP, external origins and script requirements against the actual export. Record missing controls. Test a proposed policy against required assets before rollout.
4. Keep secrets in approved host or backend storage. Check logging, error reports and sign-out for residual sensitive information. Review lockfile changes, dependency provenance and signing inputs.
5. Exercise permitted and denied roles using emulators or local fixtures. Distinguish browser checks from native and cloud evidence. Avoid production mutations during review.

## Expected Output

Prioritize findings by impact with affected paths, evidence, remediation and remaining exposure.

## Verification and Completion

Select applicable checks from [verification rules](../../rules/verification.md).
Report actual results and any untested hosts or states.

## Failure and Recovery

If a secret appears, redact it and report the affected location and rotation need. If a required permission is unclear, retain the narrower boundary and identify the missing use case.

## Example

For private records, verify the owner can read them and another fixture account cannot. Confirm the UI recovers from denial.
