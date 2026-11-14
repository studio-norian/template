# Card with background image

Group: Blog UI · Category: article-cards

[Live preview](https://ui.mantine.dev/component/article-card-image/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ArticleCardImage)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`.
- Original source directory: `lib/ArticleCardImage/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Card with background image",
  "category": "article-cards",
  "canvas": {
    "center": true,
    "maxWidth": 320
  }
}
```

## External URLs in source

These URLs remain upstream references, not downloaded assets. Replace demo imagery/links
with project-owned content; verify offline availability when required.

- https://mantine.dev
- https://images.unsplash.com/photo-1508193638397-1c4234db14d8?ixlib=rb-1.2.1&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&q=80

## ArticleCardImage.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ArticleCardImage/ArticleCardImage.tsx) · SHA-256: `8c6046f7516336f0beeb2845fbdec8c9f9f6a12179db7f62070fee30f59e37b7`

```tsx
import { Button, Paper, Text, Title } from '@mantine/core';
import classes from './ArticleCardImage.module.css';

interface ArticleCardImageData {
  category: string;
  title: string;
  link: string;
  label: string;
  image: string;
}

const data: ArticleCardImageData = {
  category: 'nature',
  title: 'Best forests to visit in North America',
  link: 'https://mantine.dev',
  label: 'Read article',
  image:
    'https://images.unsplash.com/photo-1508193638397-1c4234db14d8?ixlib=rb-1.2.1&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&q=80',
};

export function ArticleCardImage() {
  return (
    <Paper
      shadow="md"
      p="xl"
      radius="md"
      className={classes.card}
      style={{ backgroundImage: `url(${data.image})` }}
    >
      <div>
        <Text className={classes.category} size="xs">
          {data.category}
        </Text>
        <Title order={3} className={classes.title}>
          {data.title}
        </Title>
      </div>
      <Button variant="white" color="dark">
        {data.label}
      </Button>
    </Paper>
  );
}
```

## ArticleCardImage.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ArticleCardImage/ArticleCardImage.module.css) · SHA-256: `bc1450a10392309228107b9ecb2154f481222c6cefe7ac8ac7a5861691d54b71`

```css
.card {
  height: 440px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: flex-start;
  background-size: cover;
  background-position: center;
}

.title {
  font-family: Outfit, var(--mantine-font-family);
  font-weight: 600;
  color: var(--mantine-color-white);
  line-height: 1.2;
  font-size: 32px;
  margin-top: var(--mantine-spacing-xs);
}

.category {
  color: var(--mantine-color-white);
  opacity: 0.7;
  font-weight: 700;
  text-transform: uppercase;
}
```

