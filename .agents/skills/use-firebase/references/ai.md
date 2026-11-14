# Firebase AI Logic and Genkit

Sources: [AI Logic setup](https://firebase.google.com/docs/ai-logic/get-started),
[model parameters](https://firebase.google.com/docs/ai-logic/model-parameters),
[safety](https://firebase.google.com/docs/ai-logic/safety-settings),
[Genkit entry](https://firebase.google.com/docs/genkit),
[Genkit docs](https://genkit.dev/).

## Choose the execution boundary

Firebase AI Logic provides supported client access to model providers through the
Firebase integration. Current Web imports use firebase/ai, replacing older
firebase/vertexai examples. Select provider, region where applicable, model and
supported features from current documentation; model names and availability change.

Genkit is a separate framework for trusted model orchestration, flows, retrieval,
tool use and evaluation. Its authoritative docs are now at genkit.dev. Deploy it to
an actual backend such as Functions/Cloud Run; a static Next.js export cannot execute
server flows. Keep model-provider credentials on that backend.

## AI Logic workflow

1. Configure the chosen provider/API and billing prerequisites in Firebase.
2. Initialize the supported SDK/backend and select an available model deliberately.
3. Add App Check and appropriate quota/rate controls for client exposure.
4. Define request limits, multimodal MIME/size handling and streaming UI lifecycle.
5. Handle blocked/no-candidate responses, partial streams, cancellation, transient
   failures and context/token limits rather than assuming every response contains text.
6. Validate structured output with Zod. A JSON response schema guides generation but
   does not authorize actions or guarantee semantic correctness.

Do not expose Gemini Developer API secrets directly as if they were ordinary Firebase
public config. Use the documented AI Logic proxy/client setup. Browser on-device/hybrid
features depend on actual browser/device support and need an explicit cloud/failure
fallback; they are not automatically available in a WebView.

## Tools, retrieval and flows

Treat model output and retrieved content as untrusted data. Tool calls require schema
validation and the requesting user's resource authorization at the trusted execution
boundary. Never let a model-selected path or user ID bypass that authorization.
Bound tool loops and side effects; use idempotency for retried operations.

For Genkit, define flow inputs/outputs, authentication, provider plugins, prompts and
retrieval boundaries; test tool failures and malicious retrieved instructions. Evaluate
representative quality, latency and cost before changing model versions or prompts.
Store prompt/model versions for reproducibility without logging private user content
indiscriminately. Use Query for result/mutation lifecycle and local UI state for streaming
draft text; avoid persisting transient tokens into a competing accepted-data store.
