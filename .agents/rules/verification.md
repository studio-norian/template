# Verification Rules

## Scope
Read before modifying or verifying code, dependencies, or application configuration.

## Command Reference

Use [Project Commands](../docs/commands.md) for executable commands and prerequisites.
That inventory owns command descriptions; this file owns when checks are required.

## Required Checks
- For frontend changes, run build and type-check.
- For native changes, also verify the desktop build when prerequisites are available.
- For frontend/tooling changes, run lint and formatting checks; for Rust changes,
  also run rustfmt and Clippy. No JavaScript test runner is configured. Report
  blockers and unverified checks explicitly.
- For validator changes, run `npm run check:agents` and exercise valid and invalid
  isolated fixtures. These Node.js scripts do not require a frontend build.
