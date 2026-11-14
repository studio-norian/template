# Article card with image

Group: Blog UI · Category: article-cards

[Live preview](https://ui.mantine.dev/component/article-card/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ArticleCard)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`, `@tabler/icons-react`.
- Original source directory: `lib/ArticleCard/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Article card with image",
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

- https://i.imgur.com/Cij5vdL.png
- https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/avatars/avatar-1.png
- https://mantine.dev

## ArticleCard.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ArticleCard/ArticleCard.tsx) · SHA-256: `235d693ec53fc7315cedec5f28148a5db07d0e8fc250b2eba246d769fa49f2ac`

```tsx
import { IconBookmarkFilled, IconHeartFilled, IconShare2 } from '@tabler/icons-react';
import { ActionIcon, Avatar, Badge, Card, Group, Image, Text } from '@mantine/core';
import classes from './ArticleCard.module.css';

interface ArticleCardData {
  image: string;
  title: string;
  description: string;
  authorName: string;
  authorAvatar: string;
  rating: string;
  link: string;
}

const data: ArticleCardData = {
  image: 'https://i.imgur.com/Cij5vdL.png',
  title: 'Resident Evil Village review',
  description:
    'Resident Evil Village is a direct sequel to 2017’s Resident Evil 7, but takes a very different direction to its predecessor, namely the fact that this time round instead of fighting against various mutated zombies, you’re now dealing with more occult enemies like werewolves and vampires.',
  authorName: 'Bill Wormeater',
  authorAvatar:
    'https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/avatars/avatar-1.png',
  rating: 'outstanding',
  link: 'https://mantine.dev',
};

export function ArticleCard() {
  return (
    <Card withBorder radius="md" className={classes.card}>
      <Card.Section component="a" href={data.link} target="_blank" rel="noreferrer">
        <Image src={data.image} height={180} alt={data.title} className={classes.image} />
      </Card.Section>

      <Badge
        className={classes.rating}
        variant="gradient"
        gradient={{ from: 'indigo', to: 'violet', deg: 145 }}
      >
        {data.rating}
      </Badge>

      <Text
        className={classes.title}
        component="a"
        href={data.link}
        target="_blank"
        rel="noreferrer"
      >
        {data.title}
      </Text>

      <Text fz="sm" lineClamp={4} opacity={0.9}>
        {data.description}
      </Text>

      <Group justify="space-between" className={classes.footer}>
        <Group gap="xs">
          <Avatar src={data.authorAvatar} size={24} alt={data.authorName} />
          <Text fz="sm">{data.authorName}</Text>
        </Group>

        <Group gap={8}>
          <ActionIcon className={classes.action} aria-label="Like">
            <IconHeartFilled size={16} color="var(--mantine-color-red-6)" />
          </ActionIcon>
          <ActionIcon className={classes.action} aria-label="Bookmark">
            <IconBookmarkFilled size={16} color="var(--mantine-color-yellow-7)" />
          </ActionIcon>
          <ActionIcon className={classes.action} aria-label="Share">
            <IconShare2 size={16} color="var(--mantine-color-cyan-6)" />
          </ActionIcon>
        </Group>
      </Group>
    </Card>
  );
}
```

## ArticleCard.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ArticleCard/ArticleCard.module.css) · SHA-256: `7be460dd6cc55de59be4b42ff9ea7f9061654675b39f5cf0e5ce71bc5e7cf2de`

```css
.card {
  position: relative;
  background-color: var(--mantine-color-body);
  overflow: visible;
}

.rating {
  position: absolute;
  top: var(--mantine-spacing-xs);
  right: 12px;
  pointer-events: none;
}

.title {
  display: block;
  font-family: Outfit, var(--mantine-font-family);
  margin-top: var(--mantine-spacing-md);
  margin-bottom: 7px;
  color: var(--mantine-color-bright);
  font-weight: 500;
}

.image {
  border-top-left-radius: var(--mantine-radius-md);
  border-top-right-radius: var(--mantine-radius-md);
  margin-left: -1px;
  margin-right: -1px;
  margin-top: -1px;
  width: calc(100% + 2px);
}

.action {
  background-color: light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-5));

  @mixin hover {
    background-color: light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-6));
  }
}

.footer {
  margin-top: var(--mantine-spacing-md);
}
```

