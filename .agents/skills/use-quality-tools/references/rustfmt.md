# rustfmt

## Project Setup

rustfmt is a Rust toolchain component. `src-tauri/rustfmt.toml` sets both
`edition = "2024"` and `style_edition = "2024"`; other stable options use defaults.
The language edition controls parsing; the style edition controls formatting.
Prettier does not format Rust in this project.

## Commands (Repository Root)

```sh
rustup component add rustfmt
cargo fmt --version
npm run format:rust:check
npm run format:rust
```

The scripts use `cargo fmt --manifest-path src-tauri/Cargo.toml --all`, with
`-- --check` for verification. Check mode exits 0 for already formatted code and
nonzero for differences/errors, prints proposed changes, and does not write source.
Write mode formats the crate's source targets in place. Neither mode compiles the
application or runs tests.

## Workflow

1. Identify the active rustfmt version and which configuration is discovered.
   Cargo supplies the language edition from its manifest; direct `rustfmt` can
   otherwise default to 2015, so keep explicit edition configuration consistent.
2. Run check, inspect differences, then apply formatting for the intended task.
   Prefer Cargo's wrapper for the crate. Direct file formatting can also follow
   out-of-line modules; inspect the full scope before treating it as one-file-only.
3. Re-run check after writes. Follow with Clippy and project-required compilation
   when Rust code/configuration changes; formatting alone does not validate behavior.
4. Keep stable options on the stable toolchain. If an option reports nightly-only,
   choose stable behavior rather than silently switching toolchains.
5. Diagnose parse failures before changing style. Macros, comments, and fragments
   have formatting limitations; use a narrow `#[rustfmt::skip]` only when preserving
   a particular construct is necessary and document the reason.

For repeated local/CI or editor differences, compare toolchain versions, config
paths, edition, and style edition. Lockfiles do not pin Rust components. No
`rust-toolchain.toml` pin is currently configured, so report versions explicitly
and keep version-dependent claims scoped to the environment actually checked.

## Official Sources

Consulted 2026-11-13.

- [Official rustfmt guide, limitations, editions, and CLI](https://github.com/rust-lang/rustfmt)
- [Configuration options and stability](https://rust-lang.github.io/rustfmt/)
- [Rust style guide](https://doc.rust-lang.org/style-guide/)
- [Rustup components](https://rust-lang.github.io/rustup/concepts/components.html)
