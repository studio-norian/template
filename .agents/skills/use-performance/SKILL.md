---
name: use-performance
description: "Measure startup, bundle size, rendering, memory and responsiveness in static exports or native WebViews."
---

# Performance

## Purpose and Scope

Measure startup, bundle size, rendering, memory and responsiveness in static exports or native WebViews.

## Responsibility

Own reproducible measurement and bottleneck diagnosis. Leave visual redesign and package changes to their owners.

**Acceptance.** Compare equivalent runs and verify the original behavior still works.

## Inputs and Prerequisites

Define the task, host, device, dataset, cache state, target metric and existing performance budget if any. Record revision, mode, dependencies and available profiling tools.

## Reference Routing

Use [Next.js](../use-nextjs/SKILL.md) for static chunks, [Tauri](../use-tauri2/SKILL.md) for native hosts and [Query](../use-tanstack-query/SKILL.md) for repeated requests.

## Workflow

1. Define one repeatable action and completion marker. Use an existing verified export or an authorized build. Separate cold launch from warm navigation and development from production.
2. Record multiple samples per condition. Report sample count, median and range. Keep compressed transfer, on-disk bytes, time to interaction and peak memory separate.
3. Inspect network and execution traces. Attribute costs to initial JS, optional SDKs, hydration, React commits, list work, requests or IPC. Repeat mount, scroll and teardown to check retained listeners and memory.
4. Change one measured cause. Consider deferring optional imports, narrowing selectors, reducing unnecessary requests or bounding list work. Preserve keyboard access, error handling and static content.
5. Repeat on the same fixture and host. For native claims measure the actual WebView separately. Check regressions under realistic slower conditions.

## Expected Output

Give a before/after table with units, environment, reproducible steps, tradeoffs and remaining uncertainty.

## Verification and Completion

Apply the [verification rules](../../rules/verification.md) and report observed results separately from untested conditions.

## Failure and Recovery

If variance exceeds the improvement, increase repetitions or isolate background work. If no matching export or device exists, report the baseline gap instead of estimating a win.

## Example

Compare cold startup with and without the optional Firebase client using the same mode, content, cache policy and hardware.
