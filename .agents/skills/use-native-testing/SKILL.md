---
name: use-native-testing
description: "Verify installed Tauri flows on devices and desktop WebViews."
---

# Native Testing

## Responsibility

Verify installed Tauri flows on devices and desktop WebViews. Delegate tauri2 details to [use-tauri2](../use-tauri2/SKILL.md).

**Acceptance.** Verify that device evidence distinguishes installed builds from browser emulation.

## Purpose and Scope

Select a disposable simulator for Maestro or a supported desktop WebDriver host. Confirm the executable and version before launch.

## Inputs and Prerequisites

Confirm target OS, installed build identifier, device and permissions against the product requirements and `config/capabilities.json`.

## Reference Routing

Read the [command inventory](../../commands.md) when selecting platform checks.

## Workflow

1. Inspect existing adapters and reproduce the example below on a disposable fixture.
2. Exercise cold start, back navigation, permission denial and resume. Record OS, WebView and screenshots for failures.
3. Test the success path and failure recovery. Verify that device evidence distinguishes installed builds from browser emulation.

## Expected Output

Report the chosen behavior, evidence for each target and remaining limitations.

## Failure and Recovery

Mark unsupported hosts unverified and capture redacted logs for reproducible failures.

## Example

Deny notifications, resume and confirm settings remain usable with keyboard navigation.
