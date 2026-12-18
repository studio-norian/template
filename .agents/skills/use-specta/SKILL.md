---
name: use-specta
description: Build, explain, debug and migrate Specta and tauri-specta contracts. Use for Rust Type derives, Serde wire shapes, TypeScript/JSDoc export, generated Tauri v2 commands/events/channels, error modes, version compatibility and reproducible binding generation.
---

# Use Specta

## Responsibility

Use only for adoption or maintenance of generated Rust contracts. Ordinary IPC belongs to use-tauri2.

**Acceptance.** Check deterministic regeneration and the serialized payload across IPC.

## Purpose and Scope

Generate TypeScript contracts from Rust with Specta and typed Tauri v2 IPC bindings
with tauri-specta. Rust owns the contract; Serde owns wire serialization; Specta
describes it. Generated types do not provide authorization or runtime validation.

## Inputs and Prerequisites

Inspect Cargo manifests/lockfile/features, Tauri version, command registration/setup,
Serde attributes, generated output paths and frontend consumers. Determine whether
the task needs only types or executable command/event bindings. Resolve installed
versions from Cargo.lock, and distinguish installation from configured generation.
For consumers/state ownership read [application state](../../state/app.md).

## Reference Routing

Start with [index](references/index.md), then [compatibility](references/compatibility.md)
before any dependency or API change. Load use-tauri2 for native runtime/capabilities.
All reference paths are skill-relative; generation paths must be explicitly anchored
to the chosen process working directory or manifest directory.

## Workflow

1. **Pin:** select a documented compatible core/exporter/integration version tuple.
   Don't mix v1 or earlier v2 release-candidate examples with current APIs.
2. **Model:** derive Type and needed Serde traits on boundary DTOs; resolve input/output
   differences, custom serializers, integer precision and unsupported third-party types.
3. **Register:** collect the intended type roots or commands/events in one builder;
   preserve existing plugins/setup and connect its invoke handler.
4. **Generate:** choose a reproducible explicit/test/debug generation entry point and
   output location. Generate before frontend compilation; never hand-edit output.
5. **Consume:** import generated functions/types, handle the selected error mode and
   listener lifetime, and integrate Query/RHF through the real native boundary.
6. **Verify:** follow [verification](references/verification.md): compile Rust, regenerate,
   check deterministic output and frontend types, then exercise actual serialization/IPC.
7. **Report:** state versions/features, generated files, wire/error decisions, commands
   run and any unverified runtime behavior.

## Expected Output and Recovery

Deliver one authoritative Rust contract, reproducible bindings and consumers aligned
with actual wire data. For missing Type inspect derives/features before using an
override. For missing commands inspect registration and invoke handler. For generation
failure preserve the diagnostic and fix the source contract, not generated output.

## Example

“Expose a native record query and progress events”: read compatibility, commands,
wire-types and events; generate once from the registered builder, adapt Query errors
and listener cleanup, and verify in the Tauri runtime. A pure CSS change should not
load this skill.
