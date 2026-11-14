# Prettier

## Project Setup and Ownership

Prettier 3.10.1 is an exact development dependency. `.prettierrc.json` retains
defaults and explicitly preserves prose wrapping. `.prettierignore` excludes
generated output, the npm lockfile, `.agents/`, and root `AGENTS.md`. The agent
directory includes integrity-checked upstream snapshots that must not be rewritten.
Agent validators check structure, not formatting. README and supported application
and configuration files are included. Rust belongs to rustfmt; TOML/Rust formatting
plugins are not installed.

## Commands (Repository Root)

```sh
npm run format:check
npm run format
npm exec -- prettier app/page.tsx --check
npm exec -- prettier app/page.tsx --write
npm exec -- prettier --find-config-path app/page.tsx
```

`--check` preserves source and exits 0 when formatted, 1 for formatting differences,
or 2 for a tool failure. `--write` rewrites matched files. Scope writes to the files
being changed unless a repository formatting pass is requested. Quote glob arguments
so expansion is consistent across shells. Use local npm binaries, not a downloaded
or globally installed formatter with a different version.

## Workflow and Troubleshooting

1. Check the actual file, inferred parser, local version, configuration, and ignores.
   Prettier normally reads root `.gitignore` as well as `.prettierignore` when run
   from the repository root; explicit `--ignore-path` replaces the default list.
2. Run check before write to see scope. Apply formatting, then inspect output.
   Formatting is not linting, type validation, or proof of runtime behavior.
3. Keep stylistic decisions in the config instead of divergent CLI/editor settings.
   Editors should use the locally installed version and project configuration.
4. If ESLint and Prettier alternate changes, check that `eslint-config-prettier/flat`
   comes after conflicting configurations. Do not add `eslint-plugin-prettier` merely
   to run formatting inside lint; the separate commands already cover both.
5. For unrecognized files, verify whether the language is supported before choosing
   a parser. Do not force a JS parser on Rust/TOML or silently install plugins.
6. If formatting appears to change semantics, use the CLI's `--debug-check` on the
   file (separate from `--write`), inspect the result, and run relevant checks.

Use `prettier-ignore` only for a deliberate local formatting exception. Do not
ignore application directories to make a failing baseline appear clean. New
generated files should have explicit ownership and ignore entries when necessary.

## Official Sources

Consulted 2026-11-13.

- [Installation and exact version pinning](https://prettier.io/docs/install)
- [CLI, patterns, exit codes, and diagnostics](https://prettier.io/docs/cli)
- [Configuration](https://prettier.io/docs/configuration)
- [Ignoring files and nodes](https://prettier.io/docs/ignore)
- [Integration with linters](https://prettier.io/docs/integrating-with-linters)
- [Editor integration](https://prettier.io/docs/editors)
