# Official Sources and Compatibility Evidence

Consulted 2026-11-13. Directly reviewed official pages:

- [Specta setup](https://specta.dev/docs/specta): introductory tuple, Types registration,
  format-aware export and generation placement.
- [Core](https://specta.dev/docs/specta/core.md): features, Serde phases, custom codecs,
  explicit/automatic collection and numeric representation.
- [Languages](https://specta.dev/docs/specta/languages.md): TS/JSDoc layouts and other exporters.
- [Tauri Specta](https://specta.dev/docs/tauri-specta): compatible versions, commands,
  current error defaults/modes, events and channels.
- API/repositories: [Specta](https://github.com/specta-rs/specta),
  [tauri-specta](https://github.com/specta-rs/tauri-specta),
  [pinned Specta API](https://docs.rs/specta/2.0.0-rc.28/specta/),
  [pinned integration API](https://docs.rs/tauri-specta/2.0.0-rc.29/tauri_specta/).

These are authored guides, not an offline copy of every Rust API. Coverage includes
core/Serde/type modeling, TS/JSDoc output, reproducible generation, Tauri commands,
errors/events/channels, runtime validation boundaries, frontend integration and
verification/migration. Other language exporters are routed to their official docs
instead of claiming identical maturity or coverage.

The installed tuple is specta =2.0.0-rc.28, tauri-specta =2.0.0-rc.29 and the
0.0.15 Serde/TypeScript exporters. Its compatibility is grounded in the
[published manifest](https://docs.rs/crate/tauri-specta/2.0.0-rc.29/source/Cargo.toml),
not an assumption that RC numbers must match. The website's older rc.27 setup is
historical guidance. Installation/build checks do not execute these example IPC flows.

Refresh by checking official installation pages and pinned API changes, revising the
tuple and impacted topic guides together, running check:agents and then compiling/
generating/testing actual consumers when the integration is implemented.
