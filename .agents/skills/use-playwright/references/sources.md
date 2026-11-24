# Official Sources and Version Resolution

Reviewed on 2026-11-24 against official Playwright documentation and the installed
`@playwright/test` 1.65.1. The package manifest/lockfile remains authoritative;
this date/version records the authoring baseline, not a version pin for future work.

## Resolve the installed contract

1. Read `node_modules/@playwright/test/package.json` and the lockfile. Inspect
   `node_modules/playwright/types/test.d.ts` and
   `node_modules/playwright-core/types/types.d.ts` for exact signatures.
2. Use [Node.js documentation](https://playwright.dev/docs/intro) for workflows and
   [API reference](https://playwright.dev/docs/api/class-playwright) for details.
   Check “Added in” markers and [release notes](https://playwright.dev/docs/release-notes).
3. For version differences, use the matching official Git tag. The authoring
   baseline is [v1.65.1 docs source](https://github.com/microsoft/playwright/tree/v1.65.1/docs/src).
   Many JS runner guides have a `-js.md` source suffix, unlike their public URLs.
   Android API sources are under `mobile-api/`; runner APIs under `test-api/`.
4. Verify CLI flags with the installed `npx playwright test --help` before relying
   on newer examples. Do not use a `latest` download as evidence for an older install.

These guides are authored operational summaries, not vendored upstream snapshots.
Each guide links its official sources. Framework/project integration and the
Firefox workaround are explicitly project-specific.

## Official navigation

| Responsibility       | Sources                                                                                                                                                                                                                                                                                         |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Getting started      | [Installation](https://playwright.dev/docs/intro), [writing tests](https://playwright.dev/docs/writing-tests), [best practices](https://playwright.dev/docs/best-practices), [CLI](https://playwright.dev/docs/test-cli)                                                                        |
| Configuration        | [Configuration](https://playwright.dev/docs/test-configuration), [use options](https://playwright.dev/docs/test-use-options), [projects](https://playwright.dev/docs/test-projects), [web server](https://playwright.dev/docs/test-webserver), [browsers](https://playwright.dev/docs/browsers) |
| Test design          | [Isolation](https://playwright.dev/docs/browser-contexts), [fixtures](https://playwright.dev/docs/test-fixtures), [POM](https://playwright.dev/docs/pom), [parametrization](https://playwright.dev/docs/test-parameterize), [annotations](https://playwright.dev/docs/test-annotations)         |
| UI contracts         | [Locators](https://playwright.dev/docs/locators), [auto-waiting](https://playwright.dev/docs/actionability), [assertions](https://playwright.dev/docs/test-assertions), [actions](https://playwright.dev/docs/input), [navigation](https://playwright.dev/docs/navigations)                     |
| Integration          | [Authentication](https://playwright.dev/docs/auth), [network](https://playwright.dev/docs/network), [mock APIs](https://playwright.dev/docs/mock), [API tests](https://playwright.dev/docs/api-testing)                                                                                         |
| Browser state        | [Emulation](https://playwright.dev/docs/emulation), [clock](https://playwright.dev/docs/clock), [evaluation](https://playwright.dev/docs/evaluating), [browser API mocks](https://playwright.dev/docs/mock-browser-apis)                                                                        |
| Quality and evidence | [Accessibility](https://playwright.dev/docs/accessibility-testing), [visual comparisons](https://playwright.dev/docs/test-snapshots), [ARIA snapshots](https://playwright.dev/docs/aria-snapshots), [trace viewer](https://playwright.dev/docs/trace-viewer)                                    |
| Execution            | [Timeouts](https://playwright.dev/docs/test-timeouts), [parallelism](https://playwright.dev/docs/test-parallel), [retries](https://playwright.dev/docs/test-retries), [sharding](https://playwright.dev/docs/test-sharding), [reporters](https://playwright.dev/docs/test-reporters)            |
| Infrastructure       | [CI](https://playwright.dev/docs/ci), [Docker](https://playwright.dev/docs/docker), [TypeScript](https://playwright.dev/docs/test-typescript)                                                                                                                                                   |
| Other modes          | [Library](https://playwright.dev/docs/library), [components](https://playwright.dev/docs/test-components), [Android](https://playwright.dev/docs/api/class-android), [Electron](https://playwright.dev/docs/api/class-electron), [extensions](https://playwright.dev/docs/chrome-extensions)    |

For hooks, steps, tags, annotations and attachments, use the official
[Test](https://playwright.dev/docs/api/class-test) and
[TestInfo](https://playwright.dev/docs/api/class-testinfo) references. For custom
reporters, follow [Reporter](https://playwright.dev/docs/api/class-reporter).
