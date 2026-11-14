# DevTools, Builder, FAQ, and Ecosystem

Sources: [DevTools](https://react-hook-form.com/dev-tools),
[Form Builder](https://react-hook-form.com/form-builder),
[FAQ](https://react-hook-form.com/faqs), [resources](https://react-hook-form.com/resources),
[community integrations](https://react-hook-form.com/resources/3rd-party-bindings).

## Debugging tools

@hookform/devtools is an optional development dependency. Its DevTool component
receives the same control as the inspected form. Use it to inspect registered
fields, errors and state; uncontrolled values may require the panel's Refresh.
The Native action helps locate the actual input. It is diagnostic instrumentation,
not evidence of accessible UI or successful backend persistence.

Follow project dependency rules before adding it. Don't expose form contents in
production diagnostics unintentionally; remove/disable instrumentation for performance
measurement because its broad subscription can change observed rendering cost.

The browser Form Builder generates starting code for fields/rules. Review generated
names, types, defaults, labels, messages, input parsing and submission boundary before
adoption. A console.log handler and placeholder-only fields are examples, not a
finished accessible form. Don't overwrite existing form logic with generated output.

## Documentation navigation

The FAQ helps diagnose registration/ref problems, validation timing, controlled
inputs, default updates, reading APIs and testing warnings. Use the matching local
reference and actual installed types to resolve a concrete question. Guides is a
learning-path index, not another runtime API.

Resources includes articles, videos, newsletter archives and community bindings.
Their version badges matter: v6/beta tutorials can contain obsolete registration,
array or Controller patterns. Community adapters for UI systems, persistence,
JSON Schema or uploads have separate maintenance/compatibility contracts. Inspect
the selected package instead of treating catalog inclusion as a core guarantee.

About, media and sponsors pages supply project/community context, not implementation
instructions. Preserve copyright/license notices for copied source and don't imply
official endorsement of an application or this skill. Consult release history for
version-specific behavior; don't preload every tutorial or release into context.
