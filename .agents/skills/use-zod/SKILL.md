---
name: use-zod
description: Build, explain, debug, test, and migrate Zod schemas. Use for runtime validation, inferred input/output types, coercion, objects and unions, refinements, transforms, codecs, errors, metadata, JSON Schema, compilation, Mini/Core, and form or library integrations.
---

# Use Zod

## Responsibility

Own runtime parsing and inferred contracts. Delegate form interaction to use-react-hook-form.

**Acceptance.** Exercise valid, invalid and boundary inputs including transformed outputs.

## Purpose and Scope

Turn external data into a deliberate validated contract, with explicit input/output
types, normalization, errors, and version compatibility. References organize the
official Zod documentation by task, including the consulted 4.5/4.6 additions.

## Inputs and Prerequisites

- Inspect project rules, manifest/lockfile, installed exports/types, existing schemas,
  TypeScript settings, integration versions, runtime and available checks.
- Establish the actual Zod version and import path: Classic, Mini, Core, or legacy
  v3. The live website can describe APIs newer than an application's dependency.
- Identify the source of unknown data, accepted values, parsed output, missing/null/
  empty policy, unknown-key behavior, asynchronous checks and serialization boundary.
- Zod documents TypeScript 5.5+ and strict mode. Resolve the installed version from
  the lockfile; for form/wire ownership read [application state](../../state/app.md).

## Reference Routing

Use [index](references/index.md) to select topics. Start ordinary implementation
with [parsing](references/parsing.md) and the relevant schema family. Read
[versions](references/versions.md) before adopting recent APIs, and
[sources](references/sources.md) for the complete official inventory and attribution.
Supporting paths are skill-relative; application paths/commands are project-relative.
Load only the references needed for the task.

## Workflow

1. **Inspect.** Trace current input, validation, consumption and error handling. Check
   installed signatures rather than copying an incompatible website example.
2. **Model.** Separate wire/form input from domain output. Choose required/exact
   optional/nullable fields, unknown-key policy, unions and normalization order.
   Infer parsed types from schemas. For generated Rust wire contracts, keep Specta
   authoritative and check schema output compatibility rather than duplicating interfaces.
3. **Implement.** Compose the narrowest appropriate schemas. Use parse/safeParse at
   the boundary and consume parsed data. Choose async APIs for async callbacks,
   codecs for bidirectional conversion, and refinements for domain constraints.
4. **Integrate.** Map structured issues to the caller's error contract. Check adapter
   compatibility, runtime capabilities and actual persistence boundary. This starter
   is a static Next.js export in Tauri; it has no runtime Next.js API/Server Actions.
5. **Verify.** Run appropriate existing checks. Exercise valid/invalid and boundary
   inputs, missing versus undefined/null/empty, unknown keys, parsed output and async
   failures. For codecs check both directions; for generated schemas compare semantics.
   Add meaningful tests when the behavior/risk warrants them, following project rules.
6. **Report.** State the delivered schema/fix/explanation, files, version assumptions,
   verified behavior and unresolved limitations. Distinguish type checks from runtime tests.

## Expected Output

Deliver the requested implementation or source-grounded explanation with correct
input/output types and observable error behavior. Reuse project conventions and
existing adapters; do not add dependencies just because a documentation example does.

## Failure and Recovery

- Missing API: inspect installed version/export and [versions](references/versions.md).
- Unexpected coercion/default: trace parse order using [pipelines](references/pipelines.md).
- Missing properties: inspect strip/strict/loose behavior and optionality.
- Uncaught exception despite safeParse: inspect user callbacks; expected failures
  should report issues, not throw. Use async parsing for asynchronous checks.
- Type mismatch: distinguish z.input, z.output, wire values and inferred domain data;
  do not conceal incompatibility with any or a broad cast.
- Slow parsing: measure valid/invalid/async paths before using compilation or Mini.
- Documentation conflict: prefer the installed contract and dated release notes;
  reproduce the affected behavior and report uncertainty rather than inventing an API.

## Verification and Completion

The actual consumer must use the validated output, and failure must reach the expected
UI/caller without accidental data loss. Verify only checks relevant to the change;
documentation-only skill edits need resource checks, not an application build.

## Examples

- “Validate imported settings”: model unknown input, key policy and versioned defaults,
  safeParse it, show structured errors, and consume result.data after success.
- “Convert ISO strings to Date and back”: select a version-compatible codec, define
  accepted precision/offsets, and test decode/encode plus canonical round trips.
- “Change heading color”: this skill is unnecessary unless schema behavior is involved.
