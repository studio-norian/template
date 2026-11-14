# SQL Connect: PostgreSQL and Generated Connectors

Sources: [quickstart](https://firebase.google.com/docs/sql-connect/quickstart),
[schemas](https://firebase.google.com/docs/sql-connect/schemas-guide),
[queries](https://firebase.google.com/docs/sql-connect/queries-guide),
[mutations](https://firebase.google.com/docs/sql-connect/mutations-guide),
[authorization](https://firebase.google.com/docs/sql-connect/authorization-and-security),
[Web SDK](https://firebase.google.com/docs/sql-connect/web-sdk),
[schema management](https://firebase.google.com/docs/sql-connect/manage-schemas-and-connectors).

Firebase Data Connect is now called Firebase SQL Connect. Current package/CLI/config
identifiers still include firebase/data-connect, dataconnect and dataconnect.yaml.
Do not rename imports/directories solely because the marketing name changed.

## Workflow

1. Inspect service ID, location, Cloud SQL instance, schema and connector config.
   Use firebase init dataconnect only for the requested setup; preserve existing files.
2. Define GraphQL schema types/table relationships, keys, nullability and indexes
   according to relational requirements. This schema maps to PostgreSQL.
3. Define named queries/mutations in connector .gql files. Clients invoke deployed
   operations; they are not given arbitrary unrestricted SQL access.
4. Apply @auth and operation-specific ownership checks. Authenticated USER access
   alone does not restrict rows to that user. Derive ownership from auth.uid expressions
   rather than trusting an input user ID. Use current check/validation directives.
5. Generate the selected SDK from the connector definition, inspect its actual exports
   and call generated functions. Do not copy malformed quickstart snippets blindly.
6. Connect the Data Connect emulator before calls and test fixtures, denied operations,
   relationships and transactional mutation behavior.
7. Review schema diff/migration and deploy compatible server operations before shipping
   consumers. Regenerate bindings and check generated-output drift.

## Application integration

Use generated operation result/variable types. Choose generated React Query bindings
when compatible with installed Query, or wrap generated one-shot functions in Query.
Do not maintain two caches for the same result. Include project/service/connector and
identity in keys. Client Zod validation still improves input handling; it does not
replace connector/backend authorization.

Specta continues to own Rust IPC, not connector generation. Keep these code-generation
pipelines independent with documented commands/output paths. No PostgreSQL credentials
belong in the browser or Tauri binary.

## Operations

Cloud SQL capacity, network access, backups, schema migration and SQL Connect quotas
are distinct operational concerns. Inspect pricing/trial terms for the chosen region.
Use expand/backfill/contract migration when old app versions remain deployed. Test
compatibility with both old and new generated clients before dropping fields.
