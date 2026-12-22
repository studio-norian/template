---
name: use-data-persistence
description: "Choose storage, design migrations and recover persisted state across browser and native targets."
---

# Choose Data Persistence

## Purpose and Scope

Choose storage, design migrations and recover persisted state across browser and native targets.

## Responsibility

Own data lifetime and recovery. Delegate library APIs to the selected store or service.

**Acceptance.** Verify restart, isolation, failure handling and a migration from a previous valid payload.

## Inputs and Prerequisites

Inspect config/storage.ts, config/app.json, consumers, schema versions and existing data. Identify sensitivity, account ownership, offline needs and the source of truth.

## Reference Routing

Use [Zustand](../use-zustand/SKILL.md) for client preferences, [Query](../use-tanstack-query/SKILL.md) for async caches, [Tauri](../use-tauri2/SKILL.md) for native storage and [Firebase](../use-firebase/SKILL.md) when configured.

## Workflow

1. Keep temporary state in memory. Use scoped keys for small non-sensitive preferences. Use native SQLite for relational offline records only when the feature, plugin and permissions are active. Define browser behavior separately.
   For a small non-sensitive list, import `localCollection` from `@/lib/platform/local-collection`. Pass a product key suffix and a Zod array schema for JSON-safe records. Call list() after hydration. Call update(current => next) with a synchronous operation that checks the latest data. Publish the returned rows only after success. The adapter scopes the key, validates version 1 and reads older bare arrays. A failed read or write must keep the draft visible. Concurrent tabs need separate coordination.
2. For shared records identify the authoritative service, access rules, offline conflict policy and retry semantics. Include account and resource identity in cache keys. Keep credentials out of localStorage and regular persisted stores.
3. Parse reads, distinguish missing, corrupted and newer formats, and migrate known versions in order. Preserve the old value until validation and a successful write. Use transactions for related database changes.
4. Keep initial HTML deterministic. Restore after mount, avoid overwriting pending reads, and clear identity-bound caches on sign-out.
5. Test fresh, old, malformed and future data, interrupted writes, quota failure, repeat migration and account switching with isolated fixtures.

## Expected Output

Document the owner, key or schema, supported versions, rollback strategy and tested targets.

## Verification and Completion

Select applicable checks from [verification rules](../../rules/verification.md).
Report actual results and any untested hosts or states.

## Failure and Recovery

Preserve unreadable data. Offer retry or authorized reset, surface write errors and avoid reporting persistence from an in-memory result.

## Example

For a renamed preference key, read the old key only when the new key is absent, validate it and confirm two consecutive starts preserve the value.
