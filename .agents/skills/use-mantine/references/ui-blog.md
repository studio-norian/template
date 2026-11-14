# Blog UI Patterns

Source: [Blog UI catalog](ui-catalog.md#blog-ui), 11 patterns across 3 categories.
Read [adaptation workflow](ui-patterns.md) and [content components](components-content.md).

## Article cards — 7 patterns

Choose [ArticleCard](ui/article-card.md), [ArticleCardFooter](ui/article-card-footer.md),
[ArticleCardImage](ui/article-card-image.md), [ArticleCardVertical](ui/article-card-vertical.md),
[ArticlesCardsGrid](ui/articles-cards-grid.md), [CardGradient](ui/card-gradient.md), or
[ImageCard](ui/image-card.md) based on content density and image prominence.

Model stable article ID/slug, title, summary, author, publication time, tags, image and
real destination. Use semantic links and headings; don't nest save/share buttons
inside an entire-card anchor. Decide whether a background image is decorative or
whether meaningful alternative text is needed. Clamp summaries deliberately without
hiding the only accessible title. Maintain stable card heights with image aspect ratio
and check long titles, missing images and empty/filter/loading states.

ArticlesCardsGrid composes a list layout, not a content management system. Sorting,
pagination, search, fetching and publishing belong to the application. In static
Next.js, generate known content routes or use the existing supported client/native
content boundary; don't assume an on-demand server route exists.

## Table of contents — 2 patterns

[TableOfContents](ui/table-of-contents.md) and
[TableOfContentsFloating](ui/table-of-contents-floating.md) provide flat/hierarchical
navigation presentation and an indicator variant. Replace mock links/active state
with actual heading IDs and scroll tracking when required; use the library's
TableOfContents/useScrollSpy references for behavior. A gallery export sharing a core
component name is a separate local composition, so alias imports clearly.

Generate deterministic heading IDs, handle duplicates and account for sticky-header
offsets. Use the actual scroll host (document versus ScrollArea). Keep keyboard links
working without relying exclusively on pointer callbacks. Recalculate headings after
article changes and avoid obscuring content on narrow screens.

## Comments — 2 patterns

Use the two comment variants in [catalog](ui-catalog.md#comments) for author/avatar,
timestamp and text presentation. Supply stable IDs and correctly formatted dates.
Do not infer threading, moderation, editing, pagination or persistence from a static
comment block; implement only requested actions with visible pending/error states.
Render plain text safely and handle trusted rich-content rendering explicitly. Test
long words, multiline comments, missing avatars and localized time labels.

Blog patterns can also represent help articles, changelogs, internal announcements
and discussion content within this desktop project. Reuse the composition while
adapting semantic content and navigation to the actual feature.
