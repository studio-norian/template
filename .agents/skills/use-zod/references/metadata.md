# Metadata and Registries

Source: [Metadata and registries](https://zod.dev/metadata).

Registries associate schema instances with typed metadata. Create z.registry<Meta>(),
then add/get/has/remove schemas or clear the registry. An id field, when used, must
be unique within a registry; duplicate IDs throw. Scope registries by intended lifetime
instead of accumulating transient request schemas globally.

```ts
const docs = z.registry<{ title: string; deprecated?: boolean }>()
const Name = z.string().min(1).register(docs, { title: 'Display name' })
const info = docs.get(Name)
```

.register(registry, metadata) returns the same schema, unlike most immutable schema
methods. z.globalRegistry uses the GlobalMeta contract, including id/title/description/
deprecated and extensible extra fields. .meta(metadata) creates a new schema registered
in the global registry; .meta() reads its metadata. .describe(text) is the description
convenience API and likewise returns a new instance.

## Identity is significant

Metadata belongs to a schema instance, not an inferred TypeScript type. Further
schema derivation creates another instance; do not assume metadata automatically
survives every modification. Attach final annotations to the final schema, and verify
the exported JSON Schema after composition. Calling .meta(...) and then ignoring
the returned instance is a common source of missing annotations.

For custom registries, z.$output/z.$input placeholders tie metadata fields (such as
examples) to the registered schema's inferred types. The optional schema-type generic
can restrict a registry to compatible schemas. Consult the current declaration when
combining constraints and inferred placeholders. GlobalMeta augmentation changes the
whole project's type contract; use valid module augmentation, not a replacement module.

## Documentation/export workflow

1. Decide whether metadata is shared public documentation or local tool information.
2. Register stable final schemas with unique meaningful IDs.
3. Keep examples compatible with input/output direction and actual runtime validation.
4. Export through z.toJSONSchema with the desired registry and references.
5. Inspect generated constraints: metadata is copied and can override generated keys.

Do not rely on metadata to enforce validation. A descriptive minimum or format in
metadata alone does not add a corresponding Zod runtime check.
