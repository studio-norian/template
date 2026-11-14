# Firestore Models, Editions and Data Lifecycle

Sources: [model](https://firebase.google.com/docs/firestore/data-model),
[data types](https://firebase.google.com/docs/firestore/manage-data/data-types),
[edition comparison](https://firebase.google.com/docs/firestore/compare-editions-for-native-mode),
[best practices](https://firebase.google.com/docs/firestore/best-practices).

## Design from access patterns

Identify owner/tenant, list queries, ordering, write contention and growth before
choosing collection paths. Documents are bounded records, not unbounded arrays.
Use subcollections or separate collections for growing relations and query them
at the required scope. Deleting a parent document does not delete its subcollections.
Denormalized fields need an update strategy and reconciliation tests.

Prefer distributed auto IDs unless deterministic IDs express actual idempotency or
identity. Avoid sequential IDs/hot documents for high write throughput. Choose
location near users/backend; region and database identity are infrastructure choices.

## Edition and mode gate

- Standard Native mode supports Core operations with indexed queries and automatic
  single-field indexes plus explicit composite indexes.
- Enterprise Native mode supports Core and Pipeline operations. Indexes are manually
  managed and queries can run without them; performance and billing differ.
- Enterprise MongoDB compatibility has its own drivers, behavior and security model;
  do not apply Web SDK Native-mode examples to it.

Check the actual database ID/edition before suggesting an API or an index fix.
Read [queries](firestore-queries.md) for Pipeline routing. Do not silently migrate
editions to enable a query.

## Wire types and validation

Firestore Timestamp, GeoPoint, DocumentReference, Bytes and sentinel FieldValue are
not plain JSON. Decide a DTO representation before persistence, export or IPC.
Timestamp.toDate loses sub-millisecond precision; document precision requirements.
Undefined is not an ordinary stored value; model omission/null deliberately.

Use withConverter for mapping/types, but validate stored/untrusted data in fromFirestore
or a boundary parser. A converter's TS annotation alone does not validate legacy data.
Keep writes with serverTimestamp/increment distinct from fully resolved read DTOs.
Normalize nullable pending timestamps and missing documents rather than casting.

Record schemaVersion when migration needs it. Use compatible readers during rolling
updates, backfill with a trusted service, then tighten writes/rules. Include backups,
resumable progress and deletion/retention behavior in the migration plan.
