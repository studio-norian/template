# CLI, Environments and Deployment

Sources: [CLI](https://firebase.google.com/docs/cli),
[environment practices](https://firebase.google.com/docs/projects/dev-workflows/general-best-practices),
[targets](https://firebase.google.com/docs/cli/targets),
[rules deployment](https://firebase.google.com/docs/rules/manage-deploy).

## Inspect first

Read .firebaserc, firebase.json, product config and package scripts. Project aliases,
Hosting sites, bucket targets, databases and Functions codebases are different
identifiers. Use explicit --project for reproducible commands. Login selects CLI
credentials, not the Firebase user's runtime identity.

Use separate projects for environments when backend isolation is required. Preview
Hosting channels alone do not isolate Auth/database/Storage. Record regions and billing
prerequisites. Prefer short-lived CI identity/ADC where supported; avoid long-lived
login tokens or committed service-account credentials.

## Release order

1. Validate rules, queries, schema changes, indexes and backend/client compatibility.
2. Create indexes and compatible backend operations; wait for readiness.
3. Deploy appropriate rules in an order that supports the intended client transition.
   Do not loosen permissions just to make staged rollout convenient.
4. Build and deploy the selected client artifact to the correct site/channel.
5. Smoke-test resource identity, success and denial, then inspect logs/metrics.
6. Remove obsolete contracts only after supported clients no longer depend on them.

Examples, after resolving the real project and target names:

```sh
firebase deploy --project staging --only firestore:rules,firestore:indexes
firebase deploy --project staging --only functions:saveNote
firebase deploy --project staging --only hosting
firebase deploy --project staging --only dataconnect
```

Use the installed CLI's target syntax for multiple databases/buckets/sites. The
examples are independent commands, not a mandatory deploy-everything sequence.
Review init prompts and deploy removals rather than assuming commands are read-only.

## Recovery

Hosting/App Hosting rollback restores application versions, not Firestore data or
SQL schemas. Rules rollback uses a known compatible ruleset. Functions rollback
requires redeploying a compatible implementation. Data recovery depends on configured
backups/PITR and restore verification. Preserve the exact deployed inputs and document
what was locally tested versus remotely deployed.
