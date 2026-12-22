---
name: use-dependency-management
description: "Evaluate upgrades and remove unused dependencies safely."
---

# Dependency Management

## Responsibility

Evaluate upgrades and remove unused dependencies safely. Delegate quality tools details to [use-quality-tools](../use-quality-tools/SKILL.md).

**Acceptance.** Verify that each affected profile builds with a consistent lockfile.

## Purpose and Scope

Check changelogs, engine compatibility, native plugins, generated profiles and dynamic imports before trusting an unused report.

## Inputs and Prerequisites

Confirm manifest owner, lockfile, target profiles and peer ranges against the product requirements and `config/capabilities.json`.

## Reference Routing

Read the [command inventory](../../commands.md) when selecting platform checks.

## Workflow

1. Inspect existing adapters and reproduce the example below on a disposable fixture.
2. Group related packages, isolate major versions, regenerate the lockfile with the project package manager and test clean installs.
3. Test the success path and failure recovery. Verify that each affected profile builds with a consistent lockfile.

## Expected Output

Report the chosen behavior, evidence for each target and remaining limitations.

## Failure and Recovery

Restore the matching manifest and lockfile pair if compatibility checks fail.

## Example

Trace a reported unused optional SQL adapter through the generator before deciding to remove it.
