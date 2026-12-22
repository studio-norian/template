---
name: use-observability
description: "Instrument errors and performance with privacy controls."
---

# Observability

## Responsibility

Instrument errors and performance with privacy controls. Delegate app security details to [use-app-security](../use-app-security/SKILL.md).

**Acceptance.** Verify that a secret marker in a nested error never reaches the sink.

## Purpose and Scope

Define an allowlist of event names, codes, build tags and durations. Apply redaction before serialization, including nested causes.

## Inputs and Prerequisites

Confirm event purpose, consent, destination and retention policy against the product requirements and `config/capabilities.json`.

## Reference Routing

Read the [command inventory](../../commands.md) when selecting platform checks.

## Workflow

1. Inspect existing adapters and reproduce the example below on a disposable fixture.
2. Use local adapters by default. Bound queues, sampling and rate limits. Require approval for external delivery.
3. Test the success path and failure recovery. Verify that a secret marker in a nested error never reaches the sink.

## Expected Output

Report the chosen behavior, evidence for each target and remaining limitations.

## Failure and Recovery

Drop events on sink failure without blocking work or recursively logging.

## Example

Capture a failed import with a count and error code, excluding file names and contents.
