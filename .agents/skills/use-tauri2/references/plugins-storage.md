# Files, Dialogs, and Persistent Storage

Read [plugin integration](plugins.md) before installation. Verify the exact current
plugin API/permission table; these plugins serve different storage responsibilities.

## File System

[Guide](https://v2.tauri.app/plugin/file-system/) · namespace/package `fs`.
Use text versus binary APIs intentionally; resolve app directories with BaseDirectory
or the path API. Grant both command permissions and relevant paths, with deny rules
respected. `create` may truncate; use documented open/createNew/append flags to match
the intended operation. Close file handles and stop watches when finished.

Use std::fs/tokio::fs for Rust file operations; the plugin's Rust scope helpers do
not turn all raw filesystem access into ACL-enforced access. Treat resource directories
as read-only and place durable writes in app data. On mobile use the supported
sandbox/URI APIs and plugin-specific platform/privacy declarations.

Verify missing paths, permission denial, invalid content, overwrite behavior,
symlink/path boundaries relevant to the feature, and installed directory resolution.

## Dialog

[Guide](https://v2.tauri.app/plugin/dialog/).
Use native open/save and message/confirm dialogs with the appropriate async or
callback interface. Handle cancellation as a normal outcome; check single versus
multiple selection return shapes. A save picker returns a destination, not written data.
Filters aid selection but are not content validation. Avoid blocking UI-thread calls.

Desktop returns filesystem paths; iOS can return file URIs and Android content URIs.
The documented FS plugin handles these forms; don't strip URI prefixes blindly.
Mobile folder picker support is limited. Verify how chosen paths extend the relevant
runtime scopes and whether the required access survives restart.

## Persisted Scope

[Guide](https://v2.tauri.app/plugin/persisted-scope/) · Rust plugin.
Save/restore dynamic filesystem scope grants; register after FS. For asset protocol
scope persistence enable the documented protocol-asset Cargo feature. Persistence
does not bypass OS sandboxing or guarantee continued access to removed files.
Test first selection, restart, denial, removed/moved path, and grant revocation behavior.

## Store

[Guide](https://v2.tauri.app/plugin/store/).
Persistent asynchronous key/value state, suitable for selected settings/state rather
than relational queries. Use current load/LazyStore APIs; old constructor examples
may target v1/beta. Choose defaults, auto-save/manual-save behavior, and schema/version
migration deliberately. Await save when durability is required; test after a real restart.

Store is not encrypted secret storage. Define ownership and multiwindow synchronization
to avoid last-writer races; detach change listeners. Test corrupt/missing files and
partial/default settings without silently replacing unrelated user configuration.

## SQL

[Guide](https://v2.tauri.app/plugin/sql/).
Enable the selected Cargo engine feature: SQLite, MySQL, or PostgreSQL. Use current
connection URL/path semantics; SQLite's documented relative base is AppConfig, not
the working directory. Parameterize values with the driver's placeholders rather
than interpolating user text. Grant execute separately from read-only default operations.

Register ordered, uniquely versioned migrations against the intended connection;
load/preload triggers them as documented. Verify migration transaction/failure behavior
on the chosen engine and a copy of representative old data. Test fresh and upgraded
databases. Exposing arbitrary database connections/SQL to the renderer is a design
choice; do not embed remote database credentials in frontend bundles.

## Stronghold

[Guide](https://v2.tauri.app/plugin/stronghold/).
Encrypted secret/key management using Stronghold. Initialize with the documented
password-derivation function (32-byte result; built-in Argon2 support is available),
choose snapshot/client/vault lifetimes, and explicitly save changes. Do not hardcode
the password or log secret bytes. Distinguish secret procedures from ordinary store records.

Plan unlock, wrong password, lost credentials, locking/unload, migration and recovery
behavior. Encrypted storage does not protect a secret after deliberately exporting it
to a compromised renderer. Check current upstream compatibility notes before adding
historical workaround dependencies. Verify save/reopen and failure without real user secrets.
