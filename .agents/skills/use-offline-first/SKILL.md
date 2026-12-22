---
name: use-offline-first
description: "Queue offline writes and reconcile conflicts after reconnect."
---

# Offline First

## Responsibility

Queue offline writes and reconcile conflicts after reconnect. Delegate data persistence details to [use-data-persistence](../use-data-persistence/SKILL.md).

**Acceptance.** Verify that replaying an acknowledged operation cannot duplicate it.

## Purpose and Scope

Persist intent, idempotency key and base revision together before optimistic updates. Replay in order per entity under a single writer.

## Inputs and Prerequisites

Confirm user scope, storage backend and server revision contract against the product requirements and `config/capabilities.json`.

## Reference Routing

Read the [command inventory](../../commands.md) when selecting platform checks.

## Workflow

1. Inspect existing adapters and reproduce the example below on a disposable fixture.
2. Acknowledge durably before removal. Bound retry delays and pause on expiry or account switches.
3. Test the success path and failure recovery. Verify that replaying an acknowledged operation cannot duplicate it.

## Expected Output

Report the chosen behavior, evidence for each target and remaining limitations.

## Failure and Recovery

Keep both versions on revision conflict and offer explicit resolution before resuming.

## Example

Interrupt a draft upload after server acceptance, restart offline and replay the same key.
