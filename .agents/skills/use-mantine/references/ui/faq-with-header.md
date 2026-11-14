# Faq page header

Group: Page sections · Category: faq

[Live preview](https://ui.mantine.dev/component/faq-with-header/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/FaqWithHeader)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`, `@tabler/icons-react`.
- Original source directory: `lib/FaqWithHeader/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Faq page header",
  "category": "faq",
  "responsive": true,
  "canvas": {
    "center": false
  }
}
```

## External URLs in source

These URLs remain upstream references, not downloaded assets. Replace demo imagery/links
with project-owned content; verify offline availability when required.

- https://images.unsplash.com/photo-1508780709619-79562169bc64?ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80
- https://images.unsplash.com/photo-1516321318423-f06f85e504b3?ixlib=rb-1.2.1&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=600&q=80
- https://images.unsplash.com/photo-1543286386-713bdd548da4?ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80

## FaqWithHeader.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/FaqWithHeader/FaqWithHeader.tsx) · SHA-256: `c598c8f2cc007cd904afca8b933c5783fba2f31c22ed15484394c06df397cc37`

```tsx
import { Container, Overlay, SimpleGrid, Text, Title, UnstyledButton } from '@mantine/core';
import { ContactIconsList } from './ContactIcons';
import classes from './FaqWithHeader.module.css';

const categories = [
  {
    label: 'Customer Support',
    image:
      'https://images.unsplash.com/photo-1508780709619-79562169bc64?ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80',
  },
  {
    label: 'User Guides',
    image:
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?ixlib=rb-1.2.1&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=600&q=80',
  },
  {
    label: 'Sales Questions',
    image:
      'https://images.unsplash.com/photo-1543286386-713bdd548da4?ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80',
  },
];

export function FaqWithHeader() {
  const items = categories.map((category) => (
    <UnstyledButton
      style={{ backgroundImage: `url(${category.image})` }}
      className={classes.categoryCard}
      key={category.label}
    >
      <Overlay color="#000" opacity={0.6} zIndex={1} />
      <Text size="xl" ta="center" fw={700} className={classes.categoryLabel}>
        {category.label}
      </Text>
    </UnstyledButton>
  ));

  return (
    <Container className={classes.wrapper} size="lg">
      <div className={classes.header}>
        <div>
          <Title className={classes.title}>Frequently Asked Questions</Title>
          <Title className={classes.titleOverlay} role="presentation">
            FAQ
          </Title>
        </div>

        <div className={classes.contact}>
          <Text size="xl" fw={500} className={classes.contactTitle}>
            Contact us
          </Text>

          <ContactIconsList />
        </div>
      </div>

      <SimpleGrid cols={{ base: 1, sm: 3 }}>{items}</SimpleGrid>
    </Container>
  );
}
```

## ContactIcons.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/FaqWithHeader/ContactIcons.module.css) · SHA-256: `8f3e5dc488c8a6edc368bdacf49eba0eccbf871e51e1f18131b3c89f63ad2af7`

```css
.wrapper {
  display: flex;
  align-items: center;
  color: var(--mantine-color-white);
}

.icon {
  margin-right: var(--mantine-spacing-md);
  background-image: linear-gradient(
    135deg,
    var(--mantine-color-blue-4) 0%,
    var(--mantine-color-blue-6) 100%
  );
}

.title {
  color: var(--mantine-color-gray-6);
}

.description {
  color: var(--mantine-color-black);
}
```

## ContactIcons.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/FaqWithHeader/ContactIcons.tsx) · SHA-256: `037b6c31203b506ccd3aecb21f84bfbe2f0230df86334a1a49d68519c4225443`

```tsx
import { IconAt, IconMapPin, IconPhone, IconSun } from '@tabler/icons-react';
import { Stack, Text, ThemeIcon } from '@mantine/core';
import classes from './ContactIcons.module.css';

interface ContactIconProps extends Omit<React.ComponentPropsWithoutRef<'div'>, 'title'> {
  icon: typeof IconSun;
  title: React.ReactNode;
  description: React.ReactNode;
}

function ContactIcon({ icon: Icon, title, description, ...others }: ContactIconProps) {
  return (
    <div className={classes.wrapper} {...others}>
      <ThemeIcon size={40} radius="md" className={classes.icon}>
        <Icon size={24} />
      </ThemeIcon>

      <div>
        <Text size="xs" className={classes.title}>
          {title}
        </Text>
        <Text className={classes.description}>{description}</Text>
      </div>
    </div>
  );
}

const MOCKDATA = [
  { title: 'Email', description: 'hello@mantine.dev', icon: IconAt },
  { title: 'Phone', description: '+49 (800) 335 35 35', icon: IconPhone },
  { title: 'Address', description: '844 Morris Park avenue', icon: IconMapPin },
  { title: 'Working hours', description: '8 a.m. – 11 p.m.', icon: IconSun },
];

export function ContactIconsList() {
  const items = MOCKDATA.map((item, index) => <ContactIcon key={index} {...item} />);
  return <Stack>{items}</Stack>;
}
```

## FaqWithHeader.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/FaqWithHeader/FaqWithHeader.module.css) · SHA-256: `88bb4d682126e6ff17534355c34bb32c34b72ac94f17612d51dcf9da2822005c`

```css
.wrapper {
  padding-top: var(--mantine-spacing-md);
  padding-bottom: calc(var(--mantine-spacing-xl) * 2);
}

.header {
  height: 400px;
  padding-top: var(--mantine-spacing-md);
  background-image: linear-gradient(
    135deg,
    var(--mantine-color-blue-4) 0%,
    var(--mantine-color-blue-6) 100%
  );
  background-size: cover;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  position: relative;
  padding: calc(var(--mantine-spacing-xl) * 1.5) calc(var(--mantine-spacing-xl) * 2);
  border-radius: var(--mantine-radius-lg);
  margin-bottom: var(--mantine-spacing-lg);

  @media (max-width: em(1080px)) {
    height: auto;
    flex-direction: column-reverse;
    align-items: initial;
    padding: var(--mantine-spacing-xl);
  }
}

.title {
  color: var(--mantine-color-white);
  position: relative;
  z-index: 1;
  font-size: 46px;
  font-weight: 800;
  letter-spacing: -0.5px;
  font-family: Outfit, var(--mantine-font-family);

  @media (max-width: em(1080px)) {
    font-size: 22px;
    text-align: center;
    margin-top: var(--mantine-spacing-xl);
  }
}

.titleOverlay {
  z-index: 0;
  position: absolute;
  color: var(--mantine-color-white);
  font-weight: 500;
  opacity: 0.1;
  font-size: 320px;
  line-height: 1;
  top: 10px;
  left: 45px;
  pointer-events: none;
  font-family: Outfit, var(--mantine-font-family);

  @media (max-width: em(1080px)) {
    display: none;
  }
}

.contact {
  padding: calc(var(--mantine-spacing-xl) * 1.5);
  background-color: var(--mantine-color-white);
  border-radius: var(--mantine-radius-lg);
  box-shadow: var(--mantine-shadow-md);
  align-self: center;

  @media (max-width: em(1080px)) {
    padding: var(--mantine-spacing-xl);
  }
}

.contactTitle {
  color: var(--mantine-color-black);
  margin-bottom: var(--mantine-spacing-xl);
  line-height: 1;
}

.categoryCard {
  height: 160px;
  position: relative;
  background-size: 100%;
  background-position: center;
  color: var(--mantine-color-white);
  border-radius: var(--mantine-radius-lg);
  padding: var(--mantine-spacing-xl);
  overflow: hidden;
  transition: background-size 300ms ease;

  @mixin hover {
    background-size: 105%;
  }
}

.categoryLabel {
  color: var(--mantine-color-white);
  z-index: 2;
  position: relative;
}
```

