# Configuration, CLI, and Environment

Sources: [configuration files](https://v2.tauri.app/develop/configuration-files/),
[schema](https://v2.tauri.app/reference/config/),
[CLI](https://v2.tauri.app/reference/cli/),
[environment](https://v2.tauri.app/reference/environment-variables/).

## Configuration layers

Read the base config, platform-specific overrides, and CLI `--config` input to
understand the effective values. JSON is standard; JSON5/TOML require the documented
format/feature support. Validate against the installed CLI schema, not a v1 snippet.
Platform override filenames and merge behavior follow the selected CLI version.

| Section | Responsibilities |
| --- | --- |
| Root | productName, version, identifier and schema reference. |
| build | frontendDist/devUrl, before-dev/build/bundle hooks, frontend integration. |
| app | Window/webview setup, security/ACL/CSP, global JS API exposure and app behavior. |
| bundle | Targets, resources, external binaries, icons, platform installers/signing. |
| plugins | Selected plugin configuration, keyed by the plugin's actual name. |

`app.withGlobalTauri` exposes the public global API when selected; npm imports do
not require enabling it. Do not introduce old `tauri.allowlist`, `build.distDir`,
or `build.devPath` keys from v1. Config paths, frontend working directory, resource
paths, and Rust process working directory are distinct; resolve them explicitly.

Cargo features gate code such as tray/custom protocol functionality. Plugin engine
features (for example SQL) belong to that dependency. A configuration entry alone
does not install or initialize a plugin or turn on a missing Cargo feature.

## Command selection

Use existing root scripts (`npm run tauri -- <arguments>` for direct CLI access).
Inspect installed help before using platform-specific or newer flags.

| Task | CLI family |
| --- | --- |
| Inspect environment | info, --version, --help. |
| Local app | dev, build, bundle; distinguish compile from packaging. |
| Native mobile | android init/dev/build, ios init/dev/build. |
| Resources | icon. |
| Plugins | add/remove, plugin new and platform subcommands. |
| Permissions | permission/capability subcommands supported by the installed CLI. |
| Migration | migrate; inspect output and unresolved manual steps. |
| Update signatures | signer generate/sign; preserve existing keys. |

Commands can modify manifests, capabilities, generated projects, or output files.
Choose scope intentionally and inspect modifications rather than treating all CLI
commands as read-only diagnostics. A Rust target installation is not a complete SDK.

## Environment

Separate compile-time, CLI/build, runtime, and signing values. Read the exact variable
in the official environment reference. Frontend public variables are bundled and
are not a secret store. Some tooling (notably updater signing) requires actual process
environment variables rather than an assumed `.env` auto-loader. Preserve credentials
in the user's configured secret mechanism and never write them into agent references.
