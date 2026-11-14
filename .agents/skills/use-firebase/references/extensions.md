# Firebase Extensions

Sources: [overview](https://firebase.google.com/docs/extensions),
[installation](https://firebase.google.com/docs/extensions/install-extensions),
[publishers](https://firebase.google.com/docs/extensions/publishers),
[Extensions Hub](https://extensions.dev/extensions).

Extensions deploy packaged backend functionality, often with Functions, triggers and
service accounts. They are not browser packages. The consulted overview labels the
product beta; inspect the selected extension's actual release/support state.

## Install and operate

1. Identify the publisher/version and read its source, resource list, IAM requirements,
   configuration parameters, billing and documented failure behavior.
2. Confirm its trigger paths and write paths do not create loops with application
   Functions or other extensions. Determine who owns generated/derived records.
3. Configure secrets through supported bindings and environment-specific parameters.
4. Install into the requested project/region, using a separate instance when needed.
5. Test representative events, duplicates, invalid input and partial failures. Verify
   IAM/real service interactions that emulators do not reproduce.
6. Observe logs, queues and costs; document retries/backfills and operational ownership.

Examples include image processing, search indexing and user-data cleanup, but none
should be installed solely because it appears in a tutorial. Confirm that the actual
extension supports the chosen database/bucket/region and required deletion semantics.

## Upgrade and uninstall

Read version changes and compare configuration/resources before updating. Verify
backward compatibility with existing data and clients. Uninstalling extension code
does not necessarily remove all stored data or external service resources. Document
the residual data and cleanup scope rather than claiming automatic full rollback.

## Authoring

Follow publisher documentation for extension.yaml, parameter specifications, APIs,
roles, lifecycle hooks/events and packaging. Keep handlers idempotent and bounded,
validate untrusted event content and provide setup/test/upgrade instructions. Test
installation in a clean environment as well as runtime behavior; source compilation
alone does not verify extension provisioning.
