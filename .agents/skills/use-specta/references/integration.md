# Frontend Ownership and Static Runtime Boundaries

Sources: [Tauri Specta](https://specta.dev/docs/tauri-specta),
[Specta core](https://specta.dev/docs/specta/core.md).
The following is project-specific integration guidance; use companion skills for
their APIs rather than treating Specta as a framework replacement.

Generated bindings own command/type signatures. Application adapters may unwrap error
modes, validate external data and normalize UI errors, but should infer/import the
generated types instead of repeating Rust DTOs in handwritten TS interfaces.
Keep adapters in a predictable service layer and generated files clearly identifiable.

## Query and forms

Use Query for asynchronous native reads and mutations. Keys include every result-
changing input; reject Result-mode errors so Query sees failure. Native events can
invalidate relevant keys or apply authoritative versioned updates. Avoid a second
copy of the same accepted data in Zustand.

RHF owns the editable draft, which can differ from the wire DTO (empty numeric strings,
UI-only selections). Zod validates/transforms the draft into command input. Submit via
the generated command, preserve rejected drafts and reset baseline using the accepted
canonical response. Translate domain error codes at the UI boundary with i18next.

## Next.js static export

Do not invoke native commands during build/prerender or module initialization. Client
components can prerender; defer calls until the supported runtime is established.
Generated type-only imports are different from executing generated IPC functions.
Inspect module side effects if a generated runtime import causes a build failure.

Use the actual Tauri detection/availability pattern approved by the installed API.
Normal browser preview should expose a deliberate unavailable or test adapter path,
not pretend persistence succeeded. Do not introduce a runtime Next server or handwritten
HTTP proxy to reach an embedded native command.

Generation must precede frontend build/type checks on fresh checkout and CI. Resolve
paths relative to the generator's known base, not the editor's incidental working
directory. Each Tauri WebView has its own JS state; generated event APIs facilitate
communication but do not automatically synchronize caches or persisted preferences.
