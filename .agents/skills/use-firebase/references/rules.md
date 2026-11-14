# Security Rules and Authorization Tests

Sources: [basics](https://firebase.google.com/docs/rules/basics),
[behavior](https://firebase.google.com/docs/rules/rules-behavior),
[Firestore fields](https://firebase.google.com/docs/firestore/security/rules-fields),
[Firestore queries](https://firebase.google.com/docs/firestore/security/rules-query),
[unit tests](https://firebase.google.com/docs/rules/unit-tests).

## Model rules with data access

Use deny-by-default paths with explicit ownership/role predicates. Authentication
alone is not ownership. Separate read/create/update/delete when their requirements
differ. Do not fix denied queries by broadly allowing all authenticated users.

| Product | Important semantics |
| --- | --- |
| Firestore | request.resource is proposed data; resource is existing data. Rules are not filters. Overlapping allows can grant access. |
| RTDB | JSON .read/.write cascade; .validate has separate behavior and does not validate deletions. Use .indexOn for queries. |
| Storage | resource/request.resource describe object metadata. Deletion needs separate handling because proposed object data is absent. |
| SQL Connect | Connector authorization/check directives, not Firestore rules. |
| Admin/server | Trusted authorization and IAM, not client Security Rules enforcement. |

## Firestore example

This complete minimal ruleset allows a user to manage only their own simple notes.
It intentionally allows only one string field. Extend it with explicit timestamp,
sharing or role contracts when those features exist; test every added grant.

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid}/notes/{noteId} {
      function owner() {
        return request.auth != null && request.auth.uid == uid;
      }
      function validNote() {
        return request.resource.data.keys().hasAll(['title'])
          && request.resource.data.keys().hasOnly(['title'])
          && request.resource.data.title is string
          && request.resource.data.title.size() > 0
          && request.resource.data.title.size() <= 200;
      }
      allow read, delete: if owner();
      allow create, update: if owner() && validNote();
    }
  }
}
```

Fields hidden in a UI are not private: Firestore reads whole documents. Separate
sensitive fields into independently authorized documents. On updates use diff/
affectedKeys when restricting changed fields and protect immutable owner/role fields.
Rules get/exists calls have evaluation limits and can incur reads; account for them
inside transactions/batches. Collection-group queries need compatible recursive rules.

## Verification

Use @firebase/rules-unit-testing with initializeTestEnvironment, authenticatedContext,
unauthenticatedContext, assertSucceeds and assertFails. Seed through
withSecurityRulesDisabled; perform assertions through client contexts, never Admin.
Reset data and cleanup between tests. Cover outsider, missing auth, owner spoofing,
unknown fields, wrong types, deletes and allowed/forbidden list queries. Rule syntax
checking alone cannot prove authorization. Deploy the exact tested rules files.
