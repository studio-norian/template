# Clippy

## Project Setup

Clippy is a Rust toolchain component, not an npm or Cargo application dependency.
Use the component matching the active toolchain. This project has a single Tauri
crate in `src-tauri/`, Rust edition 2024, and MSRV 1.90 in `Cargo.toml`.
No `clippy.toml` or blanket pedantic/restriction policy is configured.

## Commands (Repository Root)

```sh
rustup show active-toolchain
rustup component list --installed
rustup component add clippy
cargo clippy --version
npm run lint:rust
```

The npm script runs:

```sh
cargo clippy --manifest-path src-tauri/Cargo.toml --locked --all-targets -- -D warnings
```

`--locked` prevents dependency resolution from changing Cargo.lock. `--all-targets`
checks package targets, including tests/examples when present; it does not mean
all operating systems or all feature combinations. Clippy compiles/checks code and
build scripts and writes artifacts under the target directory. It does not execute
tests or prove native UI behavior. Tauri platform libraries/SDKs must be available.

## Repair Workflow

1. Distinguish Rust compiler/build-script/dependency failures from named Clippy lints.
   Resolve prerequisites first; do not suppress lints to hide SDK problems.
2. Read the exact lint entry for the toolchain version. Review suggested fixes for
   behavior, error handling, allocation, borrowing, and compatibility with MSRV.
3. Apply a focused fix, run rustfmt, then repeat Clippy and required native checks.
   Passing Clippy is not a release build or test run.
4. For an intentional exception, scope the attribute to the smallest item and
   explain the reason. Do not enable all of `clippy::restriction`: some rules
   conflict. Add pedantic rules only for a concrete project requirement.
5. Use `cargo clippy --fix` only for an intended source-editing task after reviewing
   scope; it implies all targets and may need a clean working tree. Do not bypass
   dirty-tree protections automatically. Inspect fixes before continuing.

## Versions and Strict Warnings

`-D warnings` rejects compiler warnings as well as Clippy warnings. New Rust versions
can add diagnostics; record the active version when reproducing a failure.
Cargo manifest diagnostics are separate from rustc/Clippy flags: an unused-dependency
manifest warning can still appear while this command exits successfully. The
`check:all`/`check:quality` runner rejects these diagnostics even with exit code 0.
Current official docs recommend `CARGO_BUILD_WARNINGS=deny` with Cargo 1.97+ to
avoid cache invalidation from warning flags. This repository keeps the portable
`-- -D warnings` form to support its Rust 1.90 minimum and Windows npm scripts.
Do not assume a machine's newer toolchain changes the declared minimum.

## Official Sources

Consulted 2026-11-13.

- [Installation](https://doc.rust-lang.org/clippy/installation.html)
- [Usage, lint groups, fixes, and warning policy](https://doc.rust-lang.org/clippy/usage.html)
- [Configuration and MSRV](https://doc.rust-lang.org/clippy/configuration.html)
- [Lint catalog](https://rust-lang.github.io/rust-clippy/stable/index.html)
- [Cargo check options](https://doc.rust-lang.org/cargo/commands/cargo-check.html)
