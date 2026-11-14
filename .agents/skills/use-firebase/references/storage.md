# Cloud Storage and File Lifecycles

Sources: [setup](https://firebase.google.com/docs/storage/web/start),
[uploads](https://firebase.google.com/docs/storage/web/upload-files),
[downloads](https://firebase.google.com/docs/storage/web/download-files),
[lists](https://firebase.google.com/docs/storage/web/list-files),
[rules](https://firebase.google.com/docs/storage/security/rules-conditions).

## Setup and ownership

Use the actual bucket from config; current Cloud Storage setup requires Blaze billing.
Choose a region aligned with data access and backend processing. Scope object paths
by owner/tenant and immutable file identity, not a raw untrusted filesystem path.
Store file metadata/reference in the data product and binary content in Storage.

## Upload workflow

1. Validate client file selection/size for UX and repeat allowed size/type/ownership
   constraints in Storage Rules or the trusted upload boundary.
2. Use uploadBytes for simple uploads or uploadBytesResumable for progress, pause,
   resume and cancel. A task is an operation object, not persistable application data.
3. Observe state_changed, handle cancellation/error distinctly and release UI observers.
   Removing an observer is not the same as cancelling the upload task.
4. Await completion before publishing accepted metadata. Use a deterministic operation
   identity if retries must avoid orphaned duplicate files.
5. Reconcile object and database state on partial failure; there is no shared atomic
   transaction across Storage and Firestore/SQL Connect.

## Download and delete

getDownloadURL returns a shareable token-bearing URL; treat it as a bearer access
artifact, not as a private URL that rechecks user identity on every use. Use authenticated
download APIs or a suitable trusted access mechanism when that behavior is required.
Keep token URLs out of logs where they would expose private objects.

Use paginated list for large collections; listAll can consume memory and is not a
consistent snapshot of a changing bucket. Listing requires compatible Rules v2 and
authorization. Deletion needs explicit handling of metadata and derived thumbnails.

## Browser/native differences

CORS governs browser reads, not authorization. Configure necessary origins/methods
for SDK behavior without confusing it with rules. Convert native file selections into
a supported upload byte/blob boundary rather than passing a local path as file content.
Claimed contentType is client metadata, not proof of file contents; untrusted content
processing belongs on the backend when the feature requires it.

Verify interrupted/resumed/canceled uploads, wrong owner, oversized content, missing
objects, metadata-write failure and cleanup retries.
