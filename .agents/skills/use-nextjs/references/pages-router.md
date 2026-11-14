# Pages Router

Sources: [Pages documentation](https://nextjs.org/docs/pages),
[routing](https://nextjs.org/docs/pages/building-your-application/routing),
[data fetching](https://nextjs.org/docs/pages/building-your-application/data-fetching),
[API](https://nextjs.org/docs/pages/api-reference).

Maintain existing Pages applications using their own APIs. Pages Router remains
supported; an ordinary feature request does not require migration to App Router.
This starter itself uses App Router.

## Structure and navigation

Files in `pages` map to routes: `index.tsx`, nested paths, `[slug]`, `[...slug]`, and
`[[...slug]]`. `_app.tsx` initializes shared providers/layouts and global CSS;
`_document.tsx` customizes the server document with Html/Head/Main/NextScript, not
interactive application logic. `next/head` manages page head content; its Head
is different from the document's Head. Use custom `404.tsx`, `500.tsx`, or `_error`
according to the documented lifecycle.

`next/router` exposes Pages router fields such as query, pathname, asPath, isReady,
events, and shallow routing. Query data may be empty before hydration on statically
optimized pages; wait for the appropriate ready state in effects and avoid initial
HTML mismatches. Shallow routing applies within the same page and does not skip
data fetching for an unrelated page. Preserve or reset shared component state deliberately.

## Data functions

| API | Execution and output |
| --- | --- |
| `getStaticProps` | Build-time props; optional hosted ISR via revalidate. |
| `getStaticPaths` | Dynamic SSG paths and fallback behavior, paired with getStaticProps. |
| `getServerSideProps` | Per-request props on a server deployment. |
| `getInitialProps` | Legacy initial server/client navigation lifecycle; review before retaining or migrating. |
| Client fetch | Browser reads after hydration, with explicit state or an existing query library. |

Return serializable props, redirects, or notFound according to each exact API.
Server-only execution does not make returned props private; they reach the browser.
Do not fetch the app's own API route from a build-time function; access the source
directly. `_app.getInitialProps` can disable automatic static optimization for pages
without explicit static generation. Pages data functions do not work inside `app/`.

For dynamic SSG, `fallback: false` emits only known paths; `true` and `'blocking'`
require a hosted runtime for unknown paths and have different first-request UI.
Static export requires known paths and does not support either runtime fallback,
getServerSideProps, ISR, Proxy, API routes, or built-in i18n routing.

## API routes and preview

`pages/api/...` uses NextApiRequest/NextApiResponse and a default handler; it is not
an App Router Web Request method-export module. Dispatch methods explicitly, validate
inputs, authenticate/authorize, set response status, and end the response. Check body
parser/raw-body requirements for webhooks and platform limits for uploads/streaming.

Draft/Preview Mode uses server responses/cookies and the corresponding data-function
context. Secure enable/disable endpoints and redirects; preview secrets do not belong
in browser bundles. Neither mode provides live previews in a purely exported desktop app.

## Shared concerns

Use Pages-specific guides for CSS-in-JS, PostCSS/Babel, images, scripts, i18n, testing,
and deployment; shared concepts do not guarantee identical integration points.
Legacy Image/getInitialProps/exportPathMap documentation can remain for migration
context even when newer approaches are recommended. AMP is removed in Next.js 16.
Read [migration](migration.md) when deliberately moving routes to App Router.
