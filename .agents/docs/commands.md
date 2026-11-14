# Project Commands

Complete inventory of `package.json` scripts. Run from the repository root; pass
extra arguments after `--`. `package.json` owns the executable definitions.
Maintain this inventory as required by the [core rules](../rules/core.md).

## Setup and web

| Command | Purpose / requirements |
| --- | --- |
| `npm ci` | Install locked dependencies; requires Node.js/npm and replaces `node_modules/`. |
| `npm run hooks:install` | Enable versioned Git hooks for this checkout; changes local Git configuration. |
| `npm run dev` | Start Next.js development at `127.0.0.1:3000`. |
| `npm run web:dev` | Alias of `dev`, with argument forwarding. |
| `npm run build` | Compile and export the web app to `.next/` and `out/`. |
| `npm run web:build` | Alias of `build`, with argument forwarding. |
| `npm run build:web` | Equivalent to `build`; retained for build workflows. |
| `npm run web:preview` | Serve existing `out/` at `127.0.0.1:4173`; build first. Accepts `-- --port <port>`. |

## Validation and formatting

Checks do not intentionally rewrite source files. Type-checking generates Next.js
declarations; checkers may write caches, but do not export the web app or package
native apps. Fix/format commands below modify source files.

| Command | Purpose / requirements |
| --- | --- |
| `npm run check:all` | Agent checks, Prettier, ESLint, types, rustfmt and Clippy; requires frontend and native toolchains. Fails on any failed check or warning diagnostic. No application builds. |
| `npm run check:quality` | ESLint, Prettier, rustfmt and Clippy only, with the same zero-warning policy; excludes build, types and agent checks. |
| `node scripts/check-all.mjs [--quality-only]` | Runner behind the two aggregate commands. Executes all selected checks sequentially, streams their output and reports each result. Recognizes npm/Cargo/Prettier/Next.js/Node.js warning markers, including warnings accompanied by exit code 0. Requires npm and the selected checks' toolchains; writes only their generated declarations/caches. |
| `npm run check:agents` | Run all three agent-resource validators. |
| `npm run check:agent-resources` | Check documentation links and rule/skill indexes. |
| `npm run check:skills` | Check skill names, metadata and resource structure. |
| `npm run check:adrs` | Check ADR fields, relationships and index consistency. |
| `npm run typecheck` | Generate Next.js declarations (`next typegen`), then run TypeScript 7 without emitting JS. Writes `.next/types/`, `next-env.d.ts` and type-check caches; no prior build required. |
| `npm run lint` | Run ESLint; fail on warnings. |
| `npm run lint:fix` | Apply available ESLint fixes; modifies files. |
| `npm run format:check` | Check Prettier formatting. |
| `npm run format` | Apply Prettier formatting; modifies files. |
| `npm run lint:rust` | Run locked Clippy on all crate targets with warnings denied; requires native dependencies. |
| `npm run format:rust:check` | Check Rust formatting; requires rustfmt. |
| `npm run format:rust` | Apply rustfmt; modifies Rust files. |

## Native development and initialization

Native development starts the frontend automatically. SDKs and Rust targets must
be installed on the host. Mobile projects are included; init is for deliberate
regeneration and may rewrite native projects or install host dependencies.

| Command | Purpose / requirements |
| --- | --- |
| `npm run tauri -- <args>` | Invoke the installed Tauri CLI; side effects depend on the subcommand. |
| `npm run desktop:dev` | Start the desktop app with development tooling; requires the host's Tauri prerequisites. |
| `npm run android:dev` | Run Android development; requires Java, SDK/NDK and a device/emulator. |
| `npm run ios:dev` | Run iOS development; requires macOS/Xcode and a simulator or provisioned device. |
| `npm run android:init` | Generate/regenerate the Android native project. |
| `npm run ios:init` | Generate/regenerate the Apple native project; requires macOS. |

## Native testing builds

All commands below use debug mode and build the static frontend before packaging.
They write native build artifacts. Desktop packaging requires the matching OS;
Android requires its SDK/NDK/Java; iOS requires macOS/Xcode. See the
[testing build guide](build-distribution.md) for targets and output paths.

| Command | Purpose / requirements |
| --- | --- |
| `npm run desktop:build` | Build debug packages for the current desktop host. |
| `npm run build:macos` | Build host-architecture `.app`/`.dmg` with ad-hoc signing. |
| `npm run build:macos:universal` | Build universal `.app`/`.dmg`; requires both Apple desktop Rust targets. |
| `npm run build:windows` | Build unsigned debug NSIS `.exe` and MSI packages. |
| `npm run build:linux` | Build unsigned debug DEB, RPM and AppImage packages. |
| `npm run android:build` | Build development-signed debug APKs. |
| `npm run build:android:debug` | Equivalent to `android:build`. |
| `npm run build:android:apk` | Equivalent to `android:build`; produces debug APKs, not release APKs. |
| `npm run ios:build` | Build debug iOS packages with the debugging export method; requires development signing for devices. |
| `npm run build:ios:simulator` | Build unsigned Apple Silicon simulator archive. |
| `npm run build:ios:simulator:intel` | Build unsigned Intel simulator archive. |
| `npm run build:ios:device` | Build ARM64 device package using development signing and debugging export. |
