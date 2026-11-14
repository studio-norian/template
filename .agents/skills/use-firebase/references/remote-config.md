# Remote Config, Rollouts and Experiments

Sources: [Web setup](https://firebase.google.com/docs/remote-config/web/get-started),
[loading](https://firebase.google.com/docs/remote-config/loading),
[templates](https://firebase.google.com/docs/remote-config/templates),
[A/B Testing](https://firebase.google.com/docs/ab-testing),
[personalization](https://firebase.google.com/docs/remote-config/personalization).

## Parameter lifecycle

Define typed application defaults before fetching. Fetch downloads a candidate;
activate makes it available to consumers. Choose fetchAndActivate when immediate
activation is suitable, or fetch then activate at a stable UX boundary. Avoid layout
flicker and mid-form behavior changes. Parse JSON/string values with a runtime schema
and keep defaults for malformed or missing values.

Set fetch timeout/minimum interval appropriate to environment; low development
intervals should not silently become production polling. Real-time config updates
have SDK/platform support requirements and a listener lifecycle. Use a product's
support check where available, including IndexedDB limitations in WebViews.

## Ownership

Remote Config owns remotely supplied parameter values; Zustand can own unrelated user
preferences. Define precedence if both influence a feature. Do not persist a second
copy that prevents updated configuration from taking effect. Parameters are readable
by clients: they are neither secrets nor authoritative access controls.

## Rollout and experiments

Version templates, validate conditions and define rollback criteria. Verify available
targeting conditions per platform; Analytics is needed for audience/user-property
targeting. An SDK supporting Remote Config does not imply it supports every Firebase
A/B Testing or personalization workflow. Inspect current platform eligibility first.

For supported experiments, define a hypothesis, baseline, variants, eligibility,
activation/exposure event, primary metric and guardrail metrics. Verify assignment and
measurement before interpreting results. Do not equate an early observed difference
with a reliable winner. Keep defaults compatible with older app versions when a
template is changed or rolled back.

Test first-launch offline, throttled fetch, malformed payload, delayed activation,
listener cleanup and emergency rollback. Authorization continues to be enforced by
rules/backend regardless of the feature flag's value.
