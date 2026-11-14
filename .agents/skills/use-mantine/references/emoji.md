# Emoji Extension

Sources: [setup](upstream/emoji-getting-started.md), [EmojiPicker](upstream/emoji-emoji-picker.md),
[EmojiPickerInput](upstream/emoji-emoji-picker-input.md),
[EmojiPickerPopover](upstream/emoji-emoji-picker-popover.md).

Install @mantine/emoji and its CSS after core. Emoji data is not bundled: supply data
via a supported adapter or the documented EmojiPickerData structure.

| Data source | Adapter / tradeoff |
| --- | --- |
| @emoji-mart/data | emojiMartAdapter(data). Check bundle size and selected dataset. |
| emojibase-data | emojibaseAdapter(data, messages) with chosen locale files. |
| Custom data | categories with emoji IDs and an emojis map including names/keywords/glyphs/skins. |

Adapt the dataset once outside repeated renders. Load only required locale data and
consider lazy loading the picker. Both adapters normalize category IDs: people,
nature, foods, activity, places, objects, symbols and flags. categoryLabels keys use
these IDs. A frequent category is application-managed and isn't returned automatically.

Use EmojiPicker for an inline surface, EmojiPickerInput for an input/dropdown or
EmojiPickerPopover for a triggered popover. Read each value/onChange contract rather
than assuming the selected emoji object and displayed glyph have the same type.
Preserve skin-tone preference, search/empty state and localized control labels as
required. Virtualized grids still need a real size and correct focus behavior.

Emoji can comprise multiple code points; don't truncate a chosen glyph by a single
JavaScript code unit. Decide whether the domain stores Unicode, dataset ID or both.
Verify search, categories, keyboard navigation, selection/dismiss/focus return and
rendering with target OS fonts. Dataset updates and OS glyph support are separate.
