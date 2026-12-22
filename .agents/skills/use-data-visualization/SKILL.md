---
name: use-data-visualization
description: "Design accessible charts and comparable metrics."
---

# Data Visualization

## Responsibility

Design accessible charts and comparable metrics. Delegate gn ui ux details to [design-ui-ux](../design-ui-ux/SKILL.md).

**Acceptance.** Verify that the same comparison is possible without color or a pointer.

## Purpose and Scope

Choose lines for trends and bars with zero baseline for magnitudes. Label units, time zones, missing samples and denominators.

## Inputs and Prerequisites

Confirm audience, decision, units, aggregation window and dataset size against the product requirements and `config/capabilities.json`.

## Reference Routing

Read the [command inventory](../../commands.md) when selecting platform checks.

## Workflow

1. Inspect existing adapters and reproduce the example below on a disposable fixture.
2. Supply a text summary and equivalent accessible table. Pair colors with labels and expose tooltip content to keyboard users.
3. Test the success path and failure recovery. Verify that the same comparison is possible without color or a pointer.

## Expected Output

Report the chosen behavior, evidence for each target and remaining limitations.

## Failure and Recovery

Show the table if rendering fails and mark stale data explicitly.

## Example

Compare monthly revenue with one missing month at 320px and in dark mode. Keep the gap distinct from zero.
