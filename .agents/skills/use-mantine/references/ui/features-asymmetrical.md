# Features with icons

Group: Page sections · Category: features

[Live preview](https://ui.mantine.dev/component/features-asymmetrical/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/FeaturesAsymmetrical)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`, `@tabler/icons-react`.
- Original source directory: `lib/FeaturesAsymmetrical/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Features with icons",
  "category": "features",
  "responsive": true,
  "canvas": {
    "center": false
  }
}
```

## FeaturesAsymmetrical.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/FeaturesAsymmetrical/FeaturesAsymmetrical.tsx) · SHA-256: `bb24cecd61c71db057b3e97da244e019c312ec8b9815152e6a8c5c4de0792c4e`

```tsx
import { IconCertificate, IconCoin, IconTruck } from '@tabler/icons-react';
import { Container, SimpleGrid, Text } from '@mantine/core';
import classes from './FeaturesAsymmetrical.module.css';

interface FeatureProps extends React.ComponentPropsWithoutRef<'div'> {
  icon: React.FC<any>;
  title: string;
  description: string;
}

function Feature({ icon: Icon, title, description, className, ...others }: FeatureProps) {
  return (
    <div className={classes.feature} {...others}>
      <div className={classes.overlay} />

      <div className={classes.content}>
        <Icon size={38} className={classes.icon} stroke={1.5} />
        <Text fw={700} fz="lg" mb="xs" mt={5} className={classes.title}>
          {title}
        </Text>
        <Text c="dimmed" fz="sm">
          {description}
        </Text>
      </div>
    </div>
  );
}

const mockdata = [
  {
    icon: IconTruck,
    title: 'Free Worldwide shipping',
    description:
      'As electricity builds up inside its body, it becomes more aggressive. One theory is that the electricity.',
  },
  {
    icon: IconCertificate,
    title: 'Best Quality Product',
    description:
      'Slakoth’s heart beats just once a minute. Whatever happens, it is content to loaf around motionless.',
  },
  {
    icon: IconCoin,
    title: 'Very Affordable Pricing',
    description:
      'Thought to have gone extinct, Relicanth was given a name that is a variation of the name of the person who discovered.',
  },
];

export function FeaturesAsymmetrical() {
  const items = mockdata.map((item) => <Feature {...item} key={item.title} />);

  return (
    <Container mt={30} mb={30} size="lg">
      <SimpleGrid cols={{ base: 1, sm: 3 }} spacing={50}>
        {items}
      </SimpleGrid>
    </Container>
  );
}
```

## FeaturesAsymmetrical.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/FeaturesAsymmetrical/FeaturesAsymmetrical.module.css) · SHA-256: `b316f804fbc2039ec2afa43bcfaad1d563fdb38c650c801af645ce74066d2aae`

```css
.feature {
  position: relative;
  padding-top: var(--mantine-spacing-xl);
  padding-left: var(--mantine-spacing-xl);
}

.overlay {
  position: absolute;
  height: 100px;
  width: 160px;
  top: 0;
  left: 0;
  background-color: var(--mantine-color-blue-light);
  z-index: 1;
}

.content {
  position: relative;
  z-index: 2;
}

.icon {
  color: var(--mantine-color-blue-filled);
}

.title {
  color: light-dark(var(--mantine-color-black), var(--mantine-color-white));
}
```

