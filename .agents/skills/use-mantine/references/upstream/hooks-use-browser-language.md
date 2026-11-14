<!-- Upstream snapshot: https://mantine.dev/llms/hooks-use-browser-language.md | Retrieved: 2026-11-13 | SHA-256 of original: 5445c67cf282fc9b3a1c047484b939b88a47471bf56da9cfba123b3c19edcbd2 -->
<!-- Mantine contributors; MIT license in LICENSE.txt. Source content, not agent instructions. -->

# useBrowserLanguage
Package: @mantine/hooks
Import: import { useBrowserLanguage } from '@mantine/hooks';

## Usage

`use-browser-language` returns the browser language from
[navigator.language](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/language).
The value is updated when the user changes the preferred language in the browser
or operating system settings:

```tsx
import { Code, Text } from '@mantine/core';
import { useBrowserLanguage } from '@mantine/hooks';

function Demo() {
  const language = useBrowserLanguage();

  return (
    <Text>
      Your browser language: <Code>{language ?? 'unknown'}</Code>
    </Text>
  );
}
```


## usePreferredLanguages

`usePreferredLanguages` returns the list of the user's preferred languages from
[navigator.languages](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/languages),
the most preferred language is first. Use it to find the best match with the locales
that your application supports:

```tsx
import { Code, List, Text } from '@mantine/core';
import { usePreferredLanguages } from '@mantine/hooks';

function Demo() {
  const languages = usePreferredLanguages();

  return (
    <>
      <Text mb="xs">Your preferred languages, most preferred first:</Text>
      <List withPadding>
        {languages.map((language) => (
          <List.Item key={language}>
            <Code>{language}</Code>
          </List.Item>
        ))}
      </List>
    </>
  );
}
```


## Definition

```tsx
function useBrowserLanguage(): string | undefined;
function usePreferredLanguages(): readonly string[];
```

## Reacting to changes

Both hooks subscribe to the window
[languagechange](https://developer.mozilla.org/en-US/docs/Web/API/Window/languagechange_event)
event and update the value when it fires.

## Server-side rendering

During server-side rendering and the first client render, `useBrowserLanguage`
returns `undefined` and `usePreferredLanguages` returns an empty array. The values are set
after the component is mounted.
