---
name: use-authentication
description: "Manage login, session expiry and sign out."
---

# Authentication

## Responsibility

Manage login, session expiry and sign out. Delegate app security details to [use-app-security](../use-app-security/SKILL.md).

**Acceptance.** Verify that account switching exposes no previous user data.

## Purpose and Scope

Model unknown, signed out, active and expired states. Wait for provider hydration and enforce authorization at the service.

## Inputs and Prerequisites

Confirm enabled provider, session persistence and authorization boundary against the product requirements and `config/capabilities.json`.

## Reference Routing

Read the [command inventory](../../commands.md) when selecting platform checks.

## Workflow

1. Inspect existing adapters and reproduce the example below on a disposable fixture.
2. Scope queries per account, serialize refresh and cancel stale requests on sign out. Never log tokens or place secrets in static exports.
3. Test the success path and failure recovery. Verify that account switching exposes no previous user data.

## Expected Output

Report the chosen behavior, evidence for each target and remaining limitations.

## Failure and Recovery

Clear private caches and return to login on revoked credentials without a refresh loop.

## Example

Expire a session during a mutation then sign in as another user and assert the previous cache is inaccessible.
