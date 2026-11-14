# Analytics, Performance and Service Observability

Sources: [Analytics Web](https://firebase.google.com/docs/analytics/web/get-started),
[events](https://firebase.google.com/docs/analytics/web/events),
[DebugView](https://firebase.google.com/docs/analytics/debugview),
[Web performance](https://firebase.google.com/docs/perf-mon/get-started-web),
[Functions logs](https://firebase.google.com/docs/functions/writing-and-viewing-logs).

## Analytics

Initialize only in a supported browser environment, after any application consent
decision. Use isSupported where provided; do not import/initialize measurement during
SSR/static build. Define an event taxonomy with stable names and useful bounded
parameters. Avoid duplicate page/screen events from both automatic and custom routing.

Never log credentials, raw private document contents or identifying form values as
event parameters. An internal user ID is not an email field; apply the relevant
Analytics data policies. Reset identity associations at logout and keep analytics
separate from authentication/authorization state.

Verify intended events in DebugView and distinguish debug instrumentation from
production reporting delays. Analytics is not an operational audit log and does not
guarantee delivery of every business event.

## Performance Monitoring

The consulted Web Performance SDK is labeled beta. Check actual browser APIs and
platform coverage, especially Tauri. Automatic browser/network traces do not measure
all Rust/native work. Use custom traces for meaningful operations, stop them on every
success/failure path and choose non-sensitive attributes with bounded cardinality.

Measure baseline and regression using real latency/error data. Avoid duplicated
traces across retry attempts unless intentionally recording attempt-level metrics.
Sampling and ingestion delay mean a missing dashboard entry is not proof of no work.

## Backend and data services

Use structured Functions logs with operation IDs, severity and stable error codes.
Inspect Cloud Monitoring metrics for latency, errors, instance scaling and quotas;
Firestore Query Explain/Insights for query behavior; and SQL/Storage-specific metrics
for their bottlenecks. Add alerts to operationally meaningful thresholds and test
their routing. Billing alerts are separate from runtime error alerts.

Crashlytics is a native product, not a Web JavaScript exception collector. See
[native products](native-products.md) before proposing it for Tauri desktop.
