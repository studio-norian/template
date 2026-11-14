# React, Forms and Static Rendering

Sources: [hooks](https://react.i18next.com/latest/usetranslation-hook),
[provider](https://react.i18next.com/latest/i18nextprovider),
[Trans](https://react.i18next.com/latest/trans-component),
[SSR](https://react.i18next.com/latest/ssr).

## Provider and hooks

Register initReactI18next on the intended instance. Use I18nextProvider when providing
an explicit instance/scope; avoid a provider reading one instance while utilities use
another global singleton. `useTranslation('settings')` subscribes and loads that
namespace; multi-namespace hooks bind a default namespace, not every key ambiguously.
Check keyPrefix behavior before mixing prefixed keys with `ns:key` forms.

When loading can suspend, provide an appropriate Suspense boundary. With
`useSuspense: false`, branch on `ready`; do not render unresolved keys and inadvertently
record them as missing. Hooks still follow React ordering rules. withTranslation and
Translation render-prop are supported alternatives for existing component styles;
don't rewrite them without a reason.

## Trans recipe

Given `welcome: 'Welcome, <strong>{{name}}</strong>.'` in the common namespace:

```tsx
import { Trans, useTranslation } from 'react-i18next';

export function Welcome({ name }: { name: string }) {
  const { t } = useTranslation('common');
  return <Trans t={t} i18nKey="welcome" values={{ name }}
    components={{ strong: <strong /> }} />;
}
```

Add the key to resources/augmentation before compiling. Prefer values/components
props over object-literal JSX children and global weakening of React child types.
Trans does not load namespaces. Current v18 documentation says it independently
subscribes to language changes; earlier versions require a subscribed parent. Passing
t from useTranslation remains explicit and provides the loading lifecycle.

## State and other libraries

Store stable codes and raw values, not translated labels, in domain state or Zustand.
Recompute labels on language change. Memoized configurations need correct t/language
dependencies. RHF remains the draft owner: do not reset user edits to refresh labels.
For validation messages choose translation at render time from error codes, or rebuild
the resolver/messages and deliberately revalidate existing errors after switching.
Do not keep stale localized strings in schemas constructed once at module scope.

Only add locale to a Query key if the fetched response depends on it. Formatting the
same cached record locally does not require duplicating its cache for each language.
Translate Mantine accessible labels and Lucide icon-button names as well as visible text.

## Next.js static export and Tauri

Client components still prerender. Browser detection/storage/native APIs must not
run during module initialization used by the build. Use identical initial language
and resources for prerender and initial hydration, then apply persisted selection;
or render an intentional deterministic readiness shell until client bootstrap finishes.
Do not mutate a shared singleton per prerendered route. For locale-specific static
routes generate supported paths and resources at build time using installed Next docs.

An HTTP backend needs deployable assets under the actual WebView origin. Bundled
resources are often simpler for an offline desktop starter. Update document lang/dir
after a successful switch, and synchronize Mantine direction when RTL is supported.
Do not introduce a runtime Next server to solve translation loading.
