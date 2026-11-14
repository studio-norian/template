# Sources, Attribution, and Coverage

Consulted: November 13, 2026. Primary source:
[React Hook Form documentation](https://react-hook-form.com/docs).
Authors: React Hook Form maintainers and documentation contributors. The official
site identifies its release license as MIT. This skill is an original operational
synthesis with source references, not a verbatim documentation mirror; retain the
upstream license/copyright notices when redistributing original source code.

## Discovery and exact references

- [Machine-readable index](https://react-hook-form.com/llms.txt)
- [Combined documentation](https://react-hook-form.com/llms-full.txt)
- [Sitemap](https://react-hook-form.com/sitemap.xml)
- [Core source and releases](https://github.com/react-hook-form/react-hook-form)
- [Resolver adapters](https://github.com/react-hook-form/resolvers)
- [Lenses](https://github.com/react-hook-form/lenses)

The machine-readable index links Markdown versions of documentation pages: append
`.md` to the listed documentation URL when available. Read only relevant pages,
not the whole combined file for a small task. Installed types/lockfile versions
control which APIs an app can use; the live website can describe newer v7 features.
v8 remains beta in the consulted documentation, and Form is separately labeled beta.

## Coverage map

Each path below resolves against `https://react-hook-form.com`. This map includes
every page in the site's sitemap at consultation time: API pages, all integration
and advanced topics, and routes to tools/community indexes. External linked articles,
video contents, all historical releases and every member of external libraries are
not reproduced. Marketing/community entries route to context, not technical API claims.
Each topic reference provides operational guidance and canonical source links for
the exact details; mapping a page is not a claim to copy every example or paragraph.

### Foundations and navigation

| Official paths | Local reference |
| --- | --- |
| `/`, `/get-started`, `/docs`, `/guides` | [Fundamentals](fundamentals.md), [index](index.md) |
| `/advanced-usage` | [Index](index.md) |
| `/faqs` | [Testing/troubleshooting](testing.md), [tools](tools.md) |
| `/ts` | [TypeScript](typescript.md) |
| `/migrate-v7-to-v8` | [Migration](migration.md) |

### API: useForm and methods

| Official paths | Local reference |
| --- | --- |
| `/docs/useform` | [Configuration](useform.md), [validation](validation.md) |
| `/docs/useform/register`, `/docs/useform/unregister` | [Registration](registration.md) |
| `/docs/useform/formstate`, `/docs/useform/getfieldstate` | [State](state.md) |
| `/docs/useform/watch`, `/docs/useform/subscribe`, `/docs/useform/getvalues` | [Subscriptions](subscriptions.md) |
| `/docs/useform/handlesubmit`, `/docs/useform/form` | [Submission](submission.md) |
| `/docs/useform/reset`, `/docs/useform/resetfield`, `/docs/useform/resetdefaultvalues`, `/docs/useform/setvalue`, `/docs/useform/setvalues` | [Values and reset](values-reset.md) |
| `/docs/useform/seterror`, `/docs/useform/clearerrors`, `/docs/useform/geterrors` | [Errors](errors.md) |
| `/docs/useform/setfocus` | [Accessibility](accessibility.md) |
| `/docs/useform/trigger` | [Validation](validation.md) |
| `/docs/useform/control` | [Context](context.md) |

### API: additional hooks and components

| Official paths | Local reference |
| --- | --- |
| `/docs/usecontroller`, `/docs/usecontroller/controller` | [Controlled inputs](controlled.md) |
| `/docs/useformcontext`, `/docs/formprovider`, `/docs/createFormControl` | [Context](context.md) |
| `/docs/usewatch`, `/docs/usewatch/watch` | [Subscriptions](subscriptions.md) |
| `/docs/useformstate`, `/docs/useformstate/formstate` | [State](state.md) |
| `/docs/useformstate/errormessage` | [Errors](errors.md) |
| `/docs/usefieldarray`, `/docs/usefieldarray/fieldarray` | [Field arrays](field-arrays.md) |
| `/docs/uselens` | [Lenses](lenses.md) |

### Integrations

| Official paths | Local reference |
| --- | --- |
| `/integrations`, `/integrations/nextjs`, `/integrations/react-19`, `/integrations/shadcn-ui` | [Integrations](integrations.md) |
| `/integrations/resolvers`, `/integrations/yup`, `/integrations/zod` | [Resolvers](resolvers.md) |

### Advanced topics

| Official paths | Local reference |
| --- | --- |
| `/advanced-usage/accessibility` | [Accessibility](accessibility.md) |
| `/advanced-usage/conditional-fields`, `/advanced-usage/multi-step-forms` | [Conditional fields and wizards](conditional-wizards.md) |
| `/advanced-usage/connect-form`, `/advanced-usage/smart-form-component` | [Context](context.md) |
| `/advanced-usage/controlled-and-uncontrolled` | [Controlled inputs](controlled.md) |
| `/advanced-usage/custom-hook-with-resolver` | [Resolvers](resolvers.md) |
| `/advanced-usage/editing-saved-data` | [Values and reset](values-reset.md) |
| `/advanced-usage/error-messages`, `/advanced-usage/server-errors` | [Errors](errors.md) |
| `/advanced-usage/formprovider-performance`, `/advanced-usage/isolating-subscriptions`, `/advanced-usage/virtualized-lists` | [Performance](performance.md) |
| `/advanced-usage/opaque-types` | [TypeScript](typescript.md) |
| `/advanced-usage/server-actions` | [Integrations](integrations.md) |
| `/advanced-usage/testing` | [Testing](testing.md) |
| `/advanced-usage/transform-and-parse` | [Registration](registration.md), [resolvers](resolvers.md) |

### Tools and community context

| Official paths | Local reference |
| --- | --- |
| `/dev-tools`, `/form-builder` | [Tools](tools.md) |
| `/resources`, `/resources/3rd-party-bindings`, `/resources/articles`, `/resources/newsletters`, `/resources/videos` | [Tools and ecosystem](tools.md) |
| `/about-us`, `/media`, `/sponsors` | [Tools and ecosystem](tools.md) |

## Accuracy and maintenance

The live site contains some conflicting prose (notably form-level validate with a
resolver, conversion timing, and initial validity/subscription behavior). The relevant
local references identify those points rather than silently assuming all examples
agree. Check installed source/types and a targeted behavior test when ambiguity matters.

To update: fetch the sitemap and compare its paths with the backtick-delimited paths
in these tables; investigate additions/removals. Review relevant Markdown API pages,
version badges, exports and migration status; update topic routing and this date.
Check canonical source URLs and local references, then run `npm run check:agents`.
Review an implementation workflow and an unrelated trigger before declaring the
skill ready. Coverage is a dated documentation inventory, not a guarantee of expertise.
