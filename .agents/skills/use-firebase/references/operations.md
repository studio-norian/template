# Scaling, Billing, Backups and Data Operations

Sources: [pricing](https://firebase.google.com/pricing),
[billing management](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans),
[Firestore practices](https://firebase.google.com/docs/firestore/best-practices),
[Firestore backups](https://firebase.google.com/docs/firestore/backups),
[export/import](https://firebase.google.com/docs/firestore/manage-data/export-import),
[RTDB usage](https://firebase.google.com/docs/database/usage/monitor-usage).

## Cost model

Estimate actual request patterns, not just stored record count. Firestore listeners,
reconnections, rule-dependent reads, index storage, aggregates and egress can matter.
Standard and Enterprise editions use different billing/index models. RTDB cost depends
strongly on bandwidth and connection patterns; broad subtree listeners are expensive.
Storage includes operations, retained objects and downloads. Functions/App Hosting can
incur idle/min-instance/build/artifact costs. SQL Connect adds Cloud SQL operation costs.

Read current region-specific rates, quotas and plan requirements. Budget alerts notify;
they are not a guaranteed spending cap. Set bounded query sizes, concurrency and retry
policies as part of normal capacity planning. Inspect actual metrics before tuning.

## Scale and reliability

Avoid hot documents, sequential ID hotspots, unbounded arrays and fan-out without
limits. Choose index exemptions for fields never queried where appropriate. Co-locate
related services to reduce latency/egress, considering availability requirements.
Use staged traffic growth and workload-representative tests; do not extrapolate emulator
throughput to production capacity.

## Recovery and retention

Choose scheduled backups/PITR/export mechanisms supported by the product and edition.
An emulator export is a test fixture, not a production backup. Record retention,
restore destination, encryption/IAM and RPO/RTO. Perform a restore drill and validate
data plus rules/indexes/clients; a successful export command does not prove recovery.

TTL expiration is asynchronous and product-specific, not a guaranteed immediate
deletion deadline. Firestore document deletion does not cascade into subcollections;
Auth user deletion does not cascade into data or objects. Build resumable cleanup jobs
with explicit ownership, retention and duplicate-event behavior.

## Migration workflow

Use a trusted service for bulk changes: inventory, back up, deploy compatible readers,
backfill in bounded batches with checkpoints, validate counts/invariants and switch
writers. Keep old clients functional during rollout. Deleting fields or tightening
rules before compatible clients/backend exist can break installed desktop releases.
Distinguish code rollback, schema rollback and data restoration.
