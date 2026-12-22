---
name: use-api-contracts
description: "Validate remote API contracts and map transport failures."
---

# Api Contracts

## Responsibility

Validate remote API contracts and map transport failures. Delegate zod details to [use-zod](../use-zod/SKILL.md).

**Acceptance.** Verify that malformed payloads never enter the cache.

## Purpose and Scope

Decode unknown responses at the adapter with a Zod schema. Keep DTOs separate from domain types and forward AbortSignal.

## Inputs and Prerequisites

Confirm endpoint, schema version and status codes against the product requirements and `config/capabilities.json`.

## Reference Routing

Read the [command inventory](../../commands.md) when selecting platform checks.

## Workflow

1. Inspect existing adapters and reproduce the example below on a disposable fixture.
2. Map HTTP errors before parsing success bodies. Retry only safe operations with bounded backoff.
3. Test the success path and failure recovery. Verify that malformed payloads never enter the cache.

## Expected Output

Report the chosen behavior, evidence for each target and remaining limitations.

## Failure and Recovery

Preserve cached data, distinguish cancellation and surface a recoverable schema error.

## Example

Reject a 200 response with a missing order ID and test it beside a valid response and a 429.
