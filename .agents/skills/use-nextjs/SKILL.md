---
name: use-nextjs
description: Build, explain, debug, configure, migrate, and verify Next.js applications using version-matched documentation. Use for App Router or Pages Router routing, rendering, data, caching, forms, metadata, APIs, deployment, and framework-specific performance issues.
---

# Use Next.js

## Responsibility

Own routes, rendering and export constraints. Delegate native packaging to use-tauri2.

**Acceptance.** Verify direct load, navigation and the absence of runtime server dependencies.

## Purpose and Scope

Translate a Next.js request into a version-correct implementation or explanation,
with deliberate rendering boundaries and verification against the deployment target.
The references synthesize the official documentation across both routers; they are
not a frozen substitute for exact API signatures or a copy of every documentation page.

## Inputs and Prerequisites

- Inspect `package.json`, the lockfile, `next.config.*`, scripts, route directories,
  and relevant project rules. Determine installed Next.js/React versions, router,
  bundler, output mode, cache flags, and available checks before choosing a recipe.
- Read the relevant installed guide under `node_modules/next/dist/docs/` before
  writing Next.js code. Discover actual paths; numbered directories vary by release.
  In workspaces, resolve the target application's Next.js installation.
- Use https://nextjs.org/docs and its `/docs/llms.txt` index for discovery. If live
  docs differ from the installed version, use matching bundled docs and types;
  do not upgrade the application just to use a newer documentation example.
- Follow the project's rule index. Here, architecture and verification rules apply
  to application changes; documentation rules apply to agent-resource changes.

## Reference Routing

Start with [the topic index](references/index.md); load only the required topic.
Read [static export](references/static-export.md) for this repository's application
tasks. Read [sources](references/sources.md) when checking provenance or coverage,
and [API lookup](references/api-lookup.md) before using an unfamiliar API.
Supporting paths are skill-relative; application paths and commands are project-root-relative.
For provider/data/form integration read [application state](../../state/app.md);
server-hosted reference topics do not override this starter's static deployment.

## Workflow

1. **Inspect.** Locate the route/component and its imports, nearest layouts and
   boundaries, data source, current behavior, and reproduction. Preserve existing
   changes. For questions, inspect enough to explain the actual configuration.
2. **Classify.** Decide App versus Pages Router; build-time, request-time, or browser
   work; server versus client module boundary; and Cache Components versus previous
   cache model. Confirm the deployment supports every required runtime capability.
3. **Read.** Open the relevant topic reference and exact installed API/guide. Check
   async parameters, experimental flags, deprecations, and runtime constraints.
   For an architectural change, follow the root ADR rules before choosing a new model.
4. **Implement.** Make the smallest cohesive change in existing conventions. Keep
   interaction boundaries narrow, handle pending/error/empty states, and give data
   a deliberate freshness policy. Use installed tooling; additions follow project rules.
5. **Verify.** Run the checks required for the affected files. In this repository,
   use `npm run typecheck` for applicable frontend changes and follow the verification
   rules for other checks. When a build is explicitly requested, inspect export
   artifacts and exercise the changed route in its intended runtime. Do not
   mistake development success for production or native-runtime verification.
6. **Report.** State changed paths, resulting behavior, checks actually run, and any
   remaining blocker. Distinguish browser, exported-site, and desktop observations.

## Expected Output and Completion

Produce the requested code/configuration/docs or a source-grounded explanation.
Completion means the requested behavior is implemented, relevant checks pass, and
the target can support it. Documentation-only changes need resource validation,
not an application build. Do not introduce a test framework merely to verify a
small change; use meaningful existing checks and targeted runtime observation.

## Failure and Recovery

- Hydration/browser-global failure: inspect prerendered Client Components and move
  browser/native access to the appropriate runtime boundary; see troubleshooting.
- Export failure: identify request-time dependencies before adding dynamic flags.
  A server-only fix cannot make a static desktop bundle support a Next.js server.
- Stale data: identify the actual cache layer before adding broad invalidation.
- Type mismatch: verify installed signatures and generated types before using casts.
- Missing runtime/dependency decision: explain the concrete requirement, continue
  independent work, and ask only for the decision that blocks implementation.

## Examples

- “Add a searchable settings page”: inspect routes/output mode; implement accessible
  client interaction and verify exported navigation without a server dependency.
- “Why is this page stale?”: identify cache flags and storage layer, reproduce in
  production mode, then choose precise invalidation supported by that deployment.
- “Migrate Pages Router to App Router”: read migration, map data and layout semantics,
  migrate incrementally, and verify direct loads plus client navigation.
- “Rename a Rust command”: this skill is unnecessary unless Next.js integration changes.
