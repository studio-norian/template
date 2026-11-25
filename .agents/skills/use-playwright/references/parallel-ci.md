# Parallelism, Retries and CI

Sources: [parallelism](https://playwright.dev/docs/test-parallel),
[retries](https://playwright.dev/docs/test-retries),
[sharding](https://playwright.dev/docs/test-sharding),
[CI](https://playwright.dev/docs/ci), [Docker](https://playwright.dev/docs/docker),
[reporters](https://playwright.dev/docs/test-reporters).

## Keep concurrency safe

Files normally run in parallel; tests in a file normally run sequentially.
`fullyParallel` allows individual tests to run concurrently too. Each worker is a
separate process with its own browser; tests cannot coordinate using shared globals.

Use test-scoped contexts and unique backend IDs/output paths. `parallelIndex`
identifies a worker slot and survives worker restart; `workerIndex` changes for a
replacement worker. Neither is a unique identifier across independent CI jobs or
shards: namespace external accounts/files by run and shard as well.

Failure discards the worker/browser and can rerun beforeAll in a replacement worker.
Serial groups skip following tests after a failure and retry as a group; avoid them
as a workaround for state dependencies. A `--workers=1` pass does not establish
parallel safety.

This project deliberately configures zero retries. If another project allows them,
report first-run passes, flaky passes and final failures separately. Choose trace
retention compatible with the actual retry policy.

## CI setup

Use locked package installation, then install the corresponding browsers and host
libraries before executing tests. Official Linux container browser versions must
match the project package; the image supplies browser/system dependencies, not
the application's npm dependency installation. Pin the image tag instead of latest.
Headed Linux execution needs a display, commonly Xvfb; headless does not.

Choose worker counts from available resources; official guidance favors low counts
for reproducibility. Keep bounded suite and job timeouts with headroom to finish
reports. Preserve `forbidOnly`, process exit status and failure artifacts. Browser
caches need version-specific keys and do not replace OS dependency installation;
caching browsers is not automatically faster than downloading them.

## Sharding and reports

Use `--shard=1/4` through `--shard=4/4` on separate jobs for a four-shard run.
With fullyParallel, sharding can balance individual tests; otherwise files are the
main allocation unit. Every shard needs its environment and setup dependencies.

Use a blob reporter per shard, collect all uniquely named blobs and merge them
using the installed `playwright merge-reports --reporter=html <directory>` command.
An HTML report from one shard is not evidence for the complete matrix. Do not
overwrite reports from different projects/jobs or ignore a missing/failed shard.

Use HTML for investigation, JUnit for compatible CI consumers, JSON/custom reporters
only for a concrete integration. Upload useful artifacts even after failure with
bounded retention; screenshots/traces can contain test-user data. A workflow file
being configured is not proof it ran successfully on a hosted runner.

In this repository the multi-browser matrix remains a manual workflow to conserve
hosted compute. The local commit gate runs only the critical Chromium journeys,
including their fresh static export; automatic CI uses the explicit non-E2E profile.
