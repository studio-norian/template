# Faq with background

Group: Page sections · Category: faq

[Live preview](https://ui.mantine.dev/component/faq-with-bg/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/FaqWithBg)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`, `@tabler/icons-react`.
- Original source directory: `lib/FaqWithBg/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Faq with background",
  "category": "faq",
  "responsive": true,
  "canvas": {
    "center": false
  }
}
```

## FaqWithBg.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/FaqWithBg/FaqWithBg.tsx) · SHA-256: `f65bb480b075f5be9c77fc546edd0171e1a8807b6e8dce9de8dc6b9626f4dfb2`

```tsx
import { IconPlus } from '@tabler/icons-react';
import { Accordion, Container, ThemeIcon, Title } from '@mantine/core';
import classes from './FaqWithBg.module.css';

const placeholder =
  'It can’t help but hear a pin drop from over half a mile away, so it lives deep in the mountains where there aren’t many people or Pokémon.It was born from sludge on the ocean floor. In a sterile environment, the germs within its body can’t multiply, and it dies.It has no eyeballs, so it can’t see. It checks its surroundings via the ultrasonic waves it emits from its mouth.';

export function FaqWithBg() {
  return (
    <div className={classes.wrapper}>
      <Container size="sm">
        <Title ta="center" className={classes.title}>
          Frequently Asked Questions
        </Title>

        <Accordion
          chevronPosition="right"
          defaultValue="reset-password"
          chevronSize={26}
          variant="separated"
          disableChevronRotation
          styles={{ label: { color: 'var(--mantine-color-black)' }, item: { border: 0 } }}
          chevron={
            <ThemeIcon radius="xl" className={classes.gradient} size={26}>
              <IconPlus size={18} stroke={1.5} />
            </ThemeIcon>
          }
        >
          <Accordion.Item className={classes.item} value="reset-password">
            <Accordion.Control>How can I reset my password?</Accordion.Control>
            <Accordion.Panel>{placeholder}</Accordion.Panel>
          </Accordion.Item>

          <Accordion.Item className={classes.item} value="another-account">
            <Accordion.Control>Can I create more that one account?</Accordion.Control>
            <Accordion.Panel>{placeholder}</Accordion.Panel>
          </Accordion.Item>

          <Accordion.Item className={classes.item} value="newsletter">
            <Accordion.Control>How can I subscribe to monthly newsletter?</Accordion.Control>
            <Accordion.Panel>{placeholder}</Accordion.Panel>
          </Accordion.Item>

          <Accordion.Item className={classes.item} value="credit-card">
            <Accordion.Control>Do you store credit card information securely?</Accordion.Control>
            <Accordion.Panel>{placeholder}</Accordion.Panel>
          </Accordion.Item>

          <Accordion.Item className={classes.item} value="payment">
            <Accordion.Control>What payment systems to you work with?</Accordion.Control>
            <Accordion.Panel>{placeholder}</Accordion.Panel>
          </Accordion.Item>
        </Accordion>
      </Container>
    </div>
  );
}
```

## FaqWithBg.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/FaqWithBg/FaqWithBg.module.css) · SHA-256: `5006040c0ea1a7b78fb64e3cc9c5e905462fc69e3d8f20a2756997304f64b336`

```css
.wrapper {
  padding-top: calc(var(--mantine-spacing-xl) * 2);
  min-height: 820px;
  background-image: radial-gradient(
    var(--mantine-color-blue-6) 0%,
    var(--mantine-color-blue-4) 100%
  );
  background-repeat: no-repeat;
  background-position: top left;
  position: relative;
  color: var(--mantine-color-black);
}

.title {
  color: var(--mantine-color-white);
  font-size: 52px;
  font-family: Outfit, var(--mantine-font-family);
  font-weight: 500;
  margin-bottom: calc(var(--mantine-spacing-xl) * 1.5);
}

.item {
  background-color: var(--mantine-color-white) !important;
  border-bottom: 0;
  border-radius: var(--mantine-radius-md);
  box-shadow: var(--mantine-shadow-lg);
  overflow: hidden;
}

.control {
  font-size: var(--mantine-font-size-lg);
  padding: var(--mantine-spacing-lg) var(--mantine-spacing-xl);
  color: var(--mantine-color-black);

  @mixin hover {
    background-color: transparent;
  }
}

.content {
  padding-left: var(--mantine-spacing-xl);
  line-height: 1.6;
  color: var(--mantine-color-black);
}

.icon {
  margin-left: var(--mantine-spacing-md);
}

.gradient {
  background-image: radial-gradient(
    var(--mantine-color-blue-6) 0%,
    var(--mantine-color-blue-5) 100%
  );
}

.itemOpened {
  & .icon {
    transform: rotate(45deg);
  }
}

.button {
  display: block;
  margin-top: var(--mantine-spacing-md);

  @media (max-width: $mantine-breakpoint-sm) {
    display: block;
    width: 100%;
  }
}
```

