# Code Highlighting, Diff and JSON

Sources: [setup](upstream/code-highlight-getting-started.md),
[CodeHighlight](upstream/code-highlight-code-highlight.md), [Diff](upstream/code-highlight-diff.md),
[JsonViewer](upstream/code-highlight-json-viewer.md), [legacy route](upstream/x-code-highlight.md).

Install @mantine/code-highlight and import its CSS after core. The current package
does not choose a syntax engine for you: plainTextAdapter is the fallback.

## Adapter selection

- **Shiki:** createShikiAdapter with async highlighter initialization; good grammar
  fidelity. Install Shiki and load only needed languages/themes. resolveLanguage can
  load missing grammars lazily; unsupported/unavailable languages render plain text.
- **highlight.js:** createHighlightJsAdapter with a registered language set; install
  highlight.js and import an appropriate theme CSS. Avoid loading every language by
  default. Use local assets for an offline desktop feature instead of relying on CDN.
- **Custom adapter:** implement the documented loadContext/getHighlighter contract,
  including plain-text fallback before async setup. Treat highlighted HTML generation
  as a controlled boundary; don't mark arbitrary raw user strings as safe highlighted HTML.

Mount CodeHighlightAdapterProvider in a client-capable provider boundary with a stable
adapter. Test initial plain text, completion, language failure and scheme changes.
Consider bundle cost before adding the highlighter to every route's eager imports.

## Components

CodeHighlight renders a block; CodeHighlightTabs provides file/tab composition on the
same source page. Configure language, expand/collapse/copy controls and labels as
needed. Inline plain code usually belongs in core Code instead.

Diff compares before/after text; read its layout/line options and use realistic large
inputs when assessing performance. JsonViewer provides expandable structured data,
type indicators and copy behavior. Validate the value shape and avoid rendering huge
objects eagerly. These are viewers, not a source editor or JSON validation schema.

The legacy x-code-highlight page is retained for coverage; prefer the dedicated
code-highlight section for current setup. Verify copied data, keyboard tabs, labels,
long-line horizontal scrolling and accessible contrast in both schemes.
