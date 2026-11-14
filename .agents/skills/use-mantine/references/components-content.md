# Content, Actions and Feedback

All component details are in [catalog](catalog.md#core). This guide helps select and
combine them; the source pages retain exact props, examples and inner selectors.

## Actions

- **Button, ActionIcon, UnstyledButton:** text action, icon action or custom visual
  button. Explicitly set type for submit versus auxiliary actions inside forms.
  Loading/disabled styling must match actual ability to act. Name icon-only controls.
- **CloseButton, CopyButton:** named close action or render-prop clipboard helper;
  preserve accessible names and show copy failure/success rather than assuming support.
- **ActionBar:** bulk-selection actions at the viewport edge. Keep selected count and
  clear/cancel action visible, and avoid covering pagination or last table rows.
- **Toggle:** pressed state; distinguish it from one-shot actions and exclusive groups.

Sources: [Button](upstream/core-button.md), [ActionIcon](upstream/core-action-icon.md),
[CopyButton](upstream/core-copy-button.md), [ActionBar](upstream/core-action-bar.md).

## Text and visual content

| Components | Guidance |
| --- | --- |
| Title, Text, Anchor | Semantic headings, body copy and navigation; Text/Anchor use c for color in v9. |
| List, DataList, Table | Ordered/unordered content, label-value description list or tabular relationships. Use the correct structure. |
| Blockquote, Code, Kbd | Quotation, code or keyboard key; Code is not a full syntax highlighter. |
| Highlight, Mark, Typography | Highlight text or style rich HTML. Rendering/sanitizing external HTML is a separate concern. |
| Badge, ThemeIcon, Indicator | Status label, icon surface or corner indicator; communicate status through text as well as color. |
| Avatar, Image, BackgroundImage | Identity, semantic media or decorative background. Supply meaningful alt text or deliberately empty alt for decoration. |
| NumberFormatter, RollingNumber | Display formatting/animation, not canonical numeric state or arithmetic. Honor reduced motion and locale. |
| Timeline | Chronological events with readable labels; don't encode meaning solely in connector color. |
| Spoiler, Marquee | Collapsible long content or continuous motion. Keep controls labeled and provide a readable non-motion presentation. |
| VisuallyHidden | Screen-reader text for otherwise unnamed controls; it does not repair wrong element semantics. |

Sources: [Table](upstream/core-table.md), [DataList](upstream/core-data-list.md),
[Typography](upstream/core-typography.md), [Image](upstream/core-image.md),
[RollingNumber](upstream/core-rolling-number.md), [Marquee](upstream/core-marquee.md).

Table is a styled semantic table, not an automatic data grid. Sorting/filtering,
pagination, row selection and virtualization need deliberate implementation. Use
Table.ScrollContainer or another defined viewport for wide data; preserve headings,
selected row names and keyboard action reachability.

## Loading, progress and messages

| Components | Use |
| --- | --- |
| Loader | Small indeterminate operation indicator with an accessible status explanation. |
| Skeleton | Stable placeholder matching forthcoming content. |
| LoadingOverlay, Overlay | Visual covering of a positioned parent. Overlay does not inherently disable underlying keyboard controls. |
| Progress, RingProgress, SemiCircleProgress | Determinate progress; provide the actual range/meaning and textual value. |
| Alert | Persistent contextual message with recovery action when needed. |
| Notification | Individual notification presentation; use notifications extension for managed queues. |
| EmptyState | No-data/no-results/first-run message with an appropriate next step. |

Sources: [LoadingOverlay](upstream/core-loading-overlay.md), [Alert](upstream/core-alert.md),
[EmptyState](upstream/core-empty-state.md), [Notification](upstream/core-notification.md).
Choose aria-live/status urgency based on the event, not appearance. Avoid repeatedly
announcing every intermediate update. Keep useful content during background refresh.
