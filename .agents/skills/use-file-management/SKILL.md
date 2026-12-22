---
name: use-file-management
description: "Handle imports, exports and file picker permissions."
---

# File Management

## Responsibility

Handle imports, exports and file picker permissions. Delegate tauri2 details to [use-tauri2](../use-tauri2/SKILL.md).

**Acceptance.** Verify that invalid input leaves existing files intact.

## Purpose and Scope

Use browser File APIs or a scoped native adapter. Check size before allocation and validate content independently of extension.

## Inputs and Prerequisites

Confirm file format, size ceiling, destination and target permissions against the product requirements and `config/capabilities.json`.

## Reference Routing

Read the [command inventory](../../commands.md) when selecting platform checks.

## Workflow

1. Inspect existing adapters and reproduce the example below on a disposable fixture.
2. Reject path traversal and unsafe archive entries. Stage writes, request overwrite consent and handle cancellation separately.
3. Test the success path and failure recovery. Verify that invalid input leaves existing files intact.

## Expected Output

Report the chosen behavior, evidence for each target and remaining limitations.

## Failure and Recovery

Clean temporary files owned by the operation and report a retryable error without exposing local paths.

## Example

Try a truncated CSV, a duplicate filename and a cancelled save before a successful round trip.
