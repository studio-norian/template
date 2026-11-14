# Application Integrations and Ecosystem

Sources: [Ecosystem](https://zod.dev/ecosystem),
[library integration](https://zod.dev/library-authors).

The official ecosystem directory groups learning resources, API libraries, form
integrations, Zod→X and X→Zod generators, mocking libraries, powered-by-Zod products,
and utilities. Catalog inclusion is not a guarantee of v4/4.6/Mini compatibility.
Follow the selected adapter's own versioned documentation and peer dependencies.

## React Hook Form

Use the project's existing compatible @hookform/resolvers zodResolver rather than
manually translating every issue. Load use-react-hook-form for actual form work.
For transforms distinguish input and submission output:

```ts
const methods = useForm<z.input<typeof schema>, undefined, z.output<typeof schema>>({
  resolver: zodResolver(schema),
  defaultValues,
})
```

This fragment requires compatible imports/packages and defaults matching input. Raw
fields/getValues can differ from handleSubmit's parsed output. Define empty-string,
NaN, checkbox and date policies explicitly; avoid double conversion with valueAsNumber
plus an incompatible schema. Use async resolver mode for async checks; raw:true
changes output behavior. Assign cross-field issue paths to fields users can correct.

## Other boundary patterns

- Rust/Specta contracts: import generated wire types; keep form input/output distinct
  and verify parsed output is assignable to generated command input. Avoid maintaining
  duplicate handwritten wire interfaces. Runtime validators still need representative
  wire fixtures; static assignability alone cannot establish semantic equivalence.
- Configuration/environment: select known keys, parse once at initialization, use
  stringbool rather than Boolean('false'), and decide whether empty means missing.
- API/RPC: validate unknown bodies/params and optionally responses at the actual
  boundary. Parsed schemas don't authenticate callers or grant permissions.
- Imported files/storage: distinguish text decoding/JSON syntax, schema version,
  validation and explicit migration. A broad catch fallback can hide corrupted data.
- Query strings/FormData: values may be repeated, absent, text or File. Convert the
  transport structure explicitly before applying an object contract; Object.fromEntries
  loses duplicate values, so use getAll where the protocol permits multiple entries.
- Mock/generator adapters: check support for refinements/transforms and validate
  generated samples. A type-shaped mock need not satisfy domain constraints.
- JSON/OpenAPI generators: prefer built-in v4 JSON Schema conversion where suitable;
  legacy third-party converters may inspect removed internals.

## This starter's deployment

The Next.js UI is statically exported into Tauri. Client Zod validation works there,
but Server Actions and runtime Next.js API handlers do not exist in that deployment.
Use the actual native command or approved remote boundary. Rust must validate its
own received data; a TypeScript schema is not executed automatically in Rust.

Load use-nextjs/use-tauri2 for framework/native edits. Avoid browser/native globals
during prerender/module initialization. Serialize Date/bigint/Map/Set deliberately
across IPC and persistence, with codecs or explicit wire schemas where appropriate.
Verify the native path separately from browser-only validation and type checking.

Sponsorship, community links and the Clerk fellowship announcement provide project
context, not dependencies required by Zod. Do not install a listed service/library
merely to use validation.
