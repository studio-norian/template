# Metadata, Content, and Localization

Sources: [metadata](https://nextjs.org/docs/app/getting-started/metadata-and-og-images),
[MDX](https://nextjs.org/docs/app/guides/mdx),
[internationalization](https://nextjs.org/docs/app/guides/internationalization),
[JSON-LD](https://nextjs.org/docs/app/guides/json-ld).

## Metadata workflow

1. Use static `metadata` exports for known values, or `generateMetadata` for data-
   dependent values in Server Components. Do not export both for one segment.
2. Set intentional titles/templates, descriptions, canonical URLs, and social cards.
   Configure `metadataBase` when relative metadata URLs need a canonical origin.
3. Inspect parent/child merging: nested metadata objects can replace earlier values
   rather than deeply merging every key. Reuse shared values explicitly when needed.
4. Use `viewport`/`generateViewport` for viewport settings according to the current API.
5. Verify the actual generated HTML, card URLs, and production origin, not just types.

File conventions cover favicon/icon/apple-icon, opengraph-image/twitter-image,
robots, sitemap, and manifest. File-based metadata can override config-based metadata.
Static assets and deterministic generated metadata work in exports; request-dependent
metadata needs a server. Streaming metadata and HTML-limited bot handling differ
on hosted routes, so check bot behavior before assuming all head data blocks rendering.

`ImageResponse` generates images using supported layout/CSS/font constraints; it
is not a full browser screenshot engine. For generated image sets/sitemaps, read
`generateImageMetadata`/`generateSitemaps` and current asynchronous params/id signatures.
Generator callback signatures differ; do not blindly await or remove promises everywhere.

## Content and structured data

JSON-LD uses a script with `application/ld+json`; serialize trusted structured data
and escape `<` (for example to `\u003c`) to avoid injecting markup from content.
Ensure structured data describes visible, truthful content and valid absolute URLs.

MDX combines Markdown and executable components. Use the selected MDX integration,
its `mdx-components.tsx` convention, and bundler-compatible plugins. Remote MDX is
executable code; do not compile untrusted author content as an ordinary text parser.
For CMS preview, Draft Mode is server-only and needs authenticated enable/disable
endpoints plus deliberate cache handling; it is not available in static export.

## Internationalization

Choose locale representation, default locale, dictionaries, fallback behavior, and
link strategy. App Router often uses an `[lang]` segment and server-loaded dictionaries;
validate locales and generate known locale paths for export. Hosted locale negotiation
can use Proxy; a static desktop app needs client/native selection or build-time routes.
Pages Router's built-in i18n routing has different configuration and export limitations.

Localize document language, formatting, route links, accessible names, and alternate
URLs together. Test direct localized URLs, missing translations, and right-to-left
layout if supported. Do not introduce an i18n library merely to implement one label.
