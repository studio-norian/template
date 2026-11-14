# Article card with footer

Group: Blog UI · Category: article-cards

[Live preview](https://ui.mantine.dev/component/article-card-footer/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ArticleCardFooter)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`, `@tabler/icons-react`.
- Original source directory: `lib/ArticleCardFooter/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Article card with footer",
  "category": "article-cards",
  "dimmed": true,
  "canvas": {
    "center": true,
    "maxWidth": 320
  }
}
```

## External URLs in source

These URLs remain upstream references, not downloaded assets. Replace demo imagery/links
with project-owned content; verify offline availability when required.

- https://images.unsplash.com/photo-1483794344563-d27a8d18014e?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=500
- https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/avatars/avatar-7.png
- https://mantine.dev

## ArticleCardFooter.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ArticleCardFooter/ArticleCardFooter.tsx) · SHA-256: `9380a306630cb35e6a486e2937dcea17a9a3e41230b0cc54eaf9c94454f3f191`

```tsx
import { IconBookmarkFilled, IconHeartFilled, IconShare2 } from '@tabler/icons-react';
import { ActionIcon, Avatar, Badge, Card, Group, Image, Text } from '@mantine/core';
import classes from './ArticleCardFooter.module.css';

interface ArticleCardFooterData {
  category: string;
  image: string;
  authorName: string;
  authorAvatar: string;
  link: string;
  title: string;
  postedTime: string;
  description: string;
  footer: string;
}

const data: ArticleCardFooterData = {
  category: 'Decorations',
  image:
    'https://images.unsplash.com/photo-1483794344563-d27a8d18014e?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=500',
  authorName: 'Elsa Gardenowl',
  authorAvatar:
    'https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/avatars/avatar-7.png',
  link: 'https://mantine.dev',
  title: 'Top 50 underrated plants for house decoration',
  postedTime: 'posted 34 minutes ago',
  description:
    'Discover the best-kept secrets of home decor with our curated list of 50 underrated plants that will transform your living space into a green oasis.',
  footer: '733 people liked this',
};

export function ArticleCardFooter() {
  return (
    <Card withBorder padding="lg" radius="md" className={classes.card}>
      <Card.Section mb="lg">
        <Image src={data.image} alt={data.title} height={180} />
      </Card.Section>

      <Badge color="violet" variant="outline">
        {data.category}
      </Badge>

      <Text className={classes.title}>{data.title}</Text>

      <Group mt="lg">
        <Avatar src={data.authorAvatar} radius="sm" alt={data.authorName} />

        <div>
          <Text c="bright" fw={500}>
            {data.authorName}
          </Text>
          <Text size="xs">{data.postedTime}</Text>
        </div>
      </Group>

      <Card.Section className={classes.footer}>
        <Group justify="space-between">
          <Text size="xs">{data.footer}</Text>
          <Group gap={0}>
            <ActionIcon variant="subtle" color="gray" aria-label="Like">
              <IconHeartFilled size={20} color="var(--mantine-color-red-6)" />
            </ActionIcon>
            <ActionIcon variant="subtle" color="gray" aria-label="Bookmark">
              <IconBookmarkFilled size={20} color="var(--mantine-color-yellow-7)" />
            </ActionIcon>
            <ActionIcon variant="subtle" color="gray" aria-label="Share">
              <IconShare2 size={20} color="var(--mantine-color-cyan-6)" />
            </ActionIcon>
          </Group>
        </Group>
      </Card.Section>
    </Card>
  );
}
```

## ArticleCardFooter.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ArticleCardFooter/ArticleCardFooter.module.css) · SHA-256: `f3d3dea1ec260a5807ae9bccd130cdf475f53e3c0b6b1c5fcf28f682a3044534`

```css
.card {
  background-color: var(--mantine-color-body);
}

.title {
  font-family: Outfit, var(--mantine-font-family);
  line-height: 1.35;
  font-weight: 450;
  margin-top: var(--mantine-spacing-xs);
  color: var(--mantine-color-bright);
}

.footer {
  padding: var(--mantine-spacing-xs) var(--mantine-spacing-lg);
  margin-top: var(--mantine-spacing-md);
  border-top: 1px solid light-dark(var(--mantine-color-gray-2), var(--mantine-color-dark-5));
}
```

