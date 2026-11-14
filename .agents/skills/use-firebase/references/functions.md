# Cloud Functions: Callable, HTTP and Event Workflows

Sources: [setup](https://firebase.google.com/docs/functions/get-started),
[callables](https://firebase.google.com/docs/functions/callable),
[management](https://firebase.google.com/docs/functions/manage-functions),
[configuration](https://firebase.google.com/docs/functions/config-env),
[retries](https://firebase.google.com/docs/functions/retries),
[tips](https://firebase.google.com/docs/functions/tips).

## Choose and configure

- **Callable:** Firebase client httpsCallable sends the callable protocol and available
  Auth/App Check tokens. The handler still must require identity and authorize resources.
- **HTTP:** ordinary HTTP endpoint with explicit method/body/CORS, authentication and
  error handling. It is not interchangeable with the callable protocol.
- **Event:** Firestore/RTDB/Storage/Auth/platform event triggers as supported by the
  selected generation. Scheduled and task-queue functions have different delivery models.

Inspect installed firebase-functions exports and generation before copying code.
Current guides use both explicit v2 imports and generation-specific exports; do not
mix old (data, context) callable signatures with newer request handlers. Select a
currently supported Node/Python runtime; local Node version does not select cloud runtime.
Keep backend dependencies/config separate from the frontend static export.

## Request handling

1. Initialize Admin once in the trusted runtime.
2. Validate request shape; derive identity from verified context/token.
3. Enforce resource authorization and bounded work. App Check enforcement is separate.
4. Perform awaited operations and return supported serialized output. Use HttpsError
   for callable domain failures, with stable client-safe codes/details.
5. Log structured operation IDs and errors without tokens or private payloads.

Client getFunctions region must match the deployed function. Generic input/output
parameters on httpsCallable do not perform runtime validation. Use a shared/generated
API contract appropriate to the backend and Zod at untrusted boundaries.

## Lifecycle and delivery

Event delivery can duplicate and arrive out of order. Use idempotency keys and
transactional state transitions; prevent triggers from recursively rewriting their
own source forever. Await asynchronous work before returning. Global mutable state
can leak between concurrent requests; only reuse safe clients/configuration.

Set region, timeout, memory/CPU, concurrency and min/max instances deliberately.
Retries amplify non-idempotent work; min instances and artifacts can cost money even
with little traffic. Scheduled and queue handlers need bounded retries and observability.

## Secrets and deployment

Use parameterized config and Secret Manager bindings; read secret values only where
available at runtime. Do not introduce deprecated functions.config for new work.
Inspect deployment diffs: removing a function export can request deletion of the
remote function. Test via emulators, deploy scoped names/codebases and verify actual
authorization, trigger delivery and logs in the target environment.
