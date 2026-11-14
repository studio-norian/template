# Setup and Resource Ownership

Sources: [getting started](https://www.i18next.com/overview/getting-started),
[configuration](https://www.i18next.com/overview/configuration-options),
[API](https://www.i18next.com/overview/api),
[namespaces](https://www.i18next.com/principles/namespaces).

## Establish the contract

- Use i18next for translation resolution and react-i18next for React subscriptions.
- Define supportedLngs, fallbackLng, defaultNS and initial namespaces explicitly.
  Development defaults such as fallback `dev` are not a product language policy.
- Organize resources as language → namespace → message tree. Use feature namespaces
  when they provide meaningful loading/ownership boundaries, not one per component.
- Initialize before calling t. Await init/changeLanguage/loadNamespaces when their
  completion controls subsequent behavior; handle rejection and failed loading.
- Do not call init on every render or reinitialize on language change. Use
  changeLanguage. createInstance is useful for tests and independently scoped apps;
  cloneInstance has sharing semantics that must be intentional.

## Minimal core initialization recipe

This is an async factory, not a React component. Call once in the chosen application
bootstrap; provide the resolved instance to I18nextProvider. A client loading boundary
or deterministic preloaded initialization must exist before children use translations.

```ts
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

export const resources = {
  en: { common: { save: 'Save', items_one: '{{count}} item', items_other: '{{count}} items' } },
  es: { common: { save: 'Guardar', items_one: '{{count}} elemento', items_other: '{{count}} elementos' } },
} as const;

export async function createAppI18n(lng: 'en' | 'es') {
  const instance = createInstance();
  await instance.use(initReactI18next).init({
    resources, lng, supportedLngs: ['en', 'es'], fallbackLng: 'en',
    defaultNS: 'common', ns: ['common'],
    interpolation: { escapeValue: false },
  });
  return instance;
}
```

escapeValue false here relies on React escaping text. It is not authorization to
inject translated strings into innerHTML or to reuse the instance's output unsafely
in other sinks. Keep a separate escaping policy for non-React consumers.

## Loading choice

Bundled resources work offline and make first render predictable. An HTTP backend
reduces initial bundles but requires assets/URLs, loading UI, failure handling and
offline strategy. partialBundledLanguages is relevant when combining bundled and
backend-loaded resources. Avoid fetching a namespace already included solely because
an example enables a backend. Never assume a Tauri asset URL equals a development URL.

Set explicit empty/null behavior if it matters; defaults vary across majors. Decide
whether an intentional empty translation is valid or should resolve through fallback.
Use resource APIs for genuine runtime additions; do not mutate resource objects in
place and expect React subscriptions to discover arbitrary changes.
