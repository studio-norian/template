# Vertical article card

Group: Blog UI · Category: article-cards

[Live preview](https://ui.mantine.dev/component/article-card-vertical/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ArticleCardVertical)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`.
- Original source directory: `lib/ArticleCardVertical/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Vertical article card",
  "category": "article-cards",
  "dimmed": true,
  "responsive": true,
  "canvas": {
    "center": true,
    "maxWidth": 520
  }
}
```

## External URLs in source

These URLs remain upstream references, not downloaded assets. Replace demo imagery/links
with project-owned content; verify offline availability when required.

- https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/avatars/avatar-8.png
- https://images.unsplash.com/photo-1602080858428-57174f9431cf?ixlib=rb-1.2.1&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&q=80

## ArticleCardVertical.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ArticleCardVertical/ArticleCardVertical.tsx) · SHA-256: `088b117f2186e1c1c247d6227e348e2e15a2ede1ee81de83fd1216346d24ddd5`

```tsx
import { Avatar, Card, Group, Image, Text } from '@mantine/core';
import classes from './ArticleCardVertical.module.css';

interface ArticleCardVerticalData {
  category: string;
  title: string;
  authorName: string;
  authorAvatar: string;
  date: string;
  image: string;
}

const data: ArticleCardVerticalData = {
  category: 'technology',
  title: 'The best laptop for Frontend engineers in 2022',
  authorName: 'Elsa Typechecker',
  authorAvatar:
    'https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/avatars/avatar-8.png',
  date: 'Feb 6th',
  image:
    'https://images.unsplash.com/photo-1602080858428-57174f9431cf?ixlib=rb-1.2.1&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&q=80',
};

export function ArticleCardVertical() {
  return (
    <Card withBorder radius="md" p={0} className={classes.card}>
      <Image src={data.image} className={classes.image} alt={data.title} />

      <div className={classes.body}>
        <Text tt="uppercase" opacity={0.8} fw={700} size="xs">
          {data.category}
        </Text>
        <Text className={classes.title} mt="xs" mb="md">
          {data.title}
        </Text>
        <Group gap="xs">
          <Group gap={7}>
            <Avatar size={20} src={data.authorAvatar} alt={data.authorName} />
            <Text size="xs" c="bright">
              {data.authorName}
            </Text>
          </Group>

          <Text span size="xs" opacity={0.8}>
            •
          </Text>

          <Text size="xs" opacity={0.8}>
            {data.date}
          </Text>
        </Group>
      </div>
    </Card>
  );
}
```

## ArticleCardVertical.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ArticleCardVertical/ArticleCardVertical.module.css) · SHA-256: `fd8011b9fbd2d4dfe692e122f667c52d1e8d0f642792909f85ac87bb8238e209`

```css
.card {
  background-color: var(--mantine-color-body);
  display: flex;
  flex-wrap: nowrap;
  flex-direction: row;

  @mixin smaller-than 755px {
    flex-direction: column;
  }
}

.image {
  max-width: 220px;

  @mixin smaller-than 755px {
    max-width: 100%;
    max-height: 180px;
  }
}

.title {
  font-weight: 500;
  font-family: Outfit, var(--mantine-font-family);
  line-height: 1.2;
  color: var(--mantine-color-bright);
}

.body {
  padding: var(--mantine-spacing-md);
}
```

