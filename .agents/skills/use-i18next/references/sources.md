# Official Sources and Coverage

Consulted 2026-11-13. These are authored operational guides, not verbatim snapshots or
a promise that every plugin is covered. Canonical documentation inventories:
[i18next](https://www.i18next.com/llms.txt) and
[react-i18next](https://react.i18next.com/llms.txt). Individual pages support `.md`.

Core sources directly reviewed: [getting started](https://www.i18next.com/overview/getting-started),
[TypeScript](https://www.i18next.com/overview/typescript),
[React hooks setup](https://react.i18next.com/latest/using-with-hooks),
[Trans](https://react.i18next.com/latest/trans-component).
Each topic guide links additional official API pages for implementation-time lookup.

Coverage: initialization/instances, configuration/resources/namespaces, message
resolution/interpolation/plurals/context/nesting, rich React text, formatting/RTL,
detection/persistence, typed keys/selectors, backends/plugins/extraction, migration,
tests and static desktop integration. Static Next/Tauri and ownership advice is project
integration synthesis; it is not an upstream requirement for all i18next applications.

The live docs span v25 selector introduction, v26 additions, v27 type/default notes
and react-i18next v18 behavior. No single unverified “latest version” is asserted.
Match package-lock and installed types. In particular selectors remain opt-in and
Trans v18 subscription/entity behavior differs from older releases.

To refresh: consult both inventories, read changed topics and migration notes, update
the corresponding guide and date, validate links with check:agents, then exercise the
affected behavior against installed packages. Skill authoring does not install or
runtime-test those libraries.
