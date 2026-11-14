# Other Extensions

Source: [extension overview](upstream/x-extensions.md) and individual pages below.
Use only required packages, aligned Mantine versions, explicit peers and stylesheet
order. Extension state is not automatically application persistence.

## Notifications, modals, progress and command search

| Extension / source | Setup and behavior |
| --- | --- |
| [Notifications](upstream/x-notifications.md) | Install package/CSS, mount one Notifications inside MantineProvider. Use notifications.show/update/hide and queue cleanup APIs with stable IDs. Don't mount multiple roots unintentionally. |
| [Modals](upstream/x-modals.md) | ModalsProvider with regular/confirm/context modals; configure labels/context typing. Return focus and keep async failure visible. Read closure/update behavior before using for multistep stateful editors. |
| [NProgress](upstream/x-nprogress.md) | NavigationProgress root/styles and nprogress controls. Tie start/complete to actual lifecycle and failures, not fabricated percentage. |
| [Spotlight](upstream/x-spotlight.md) | Command search with action IDs, handlers, filtering/groups and keyboard shortcut. Respect text inputs, empty results, loading and focus return. |

Notifications v9 pauses timers across visible notifications on hover by default;
pauseResetOnHover="notification" restores per-notification behavior. A toast should
complement persistent field/status errors, not be the only explanation for failure.
Core Notification is just presentation, not the managed extension root.

## Media and files

### Carousel

Source: [Carousel](upstream/x-carousel.md). Install documented compatible Embla peers
and styles. v9 options such as loop/dragFree/align go through emblaOptions where
documented; don't copy old top-level props. Define slideSize/slideGap, responsive
behavior and fixed height for vertical orientation. getEmblaApi enables advanced
integration; clean up external subscriptions. Label carousel and previous/next controls.
If using autoplay, provide a pause strategy and respect reduced motion.

### Dropzone

Source: [Dropzone](upstream/x-dropzone.md). Configure accepted types, size/count,
loading/disabled and onDrop/onReject feedback. Dropzone.Accept/Reject/Idle are visual
states; inspect prop/ref requirements for click-to-open controls. Files are browser
File objects, not uploaded content or native paths. Upload/save separately and revoke
preview URLs. In Tauri, native window drag/drop configuration can intercept browser
drag events; check the actual runtime before blaming the component.

### Lightbox

Source: [Lightbox](upstream/x-lightbox.md). Configure image/video/custom slides,
opened/currentIndex and close/index callbacks. Or mount Lightbox.Provider and use
its static store API; createLightbox isolates multiple instances. Supply image alt,
video labels and translated controls. Thumbnails can use smaller thumbSrc assets.
Zoom, fullscreen, download and keyboard shortcuts are optional features with distinct
browser/native behavior. Focus trap/return and live slide announcements are documented.
Avoid custom slides whose own shortcuts conflict with viewer controls.

## Rich text editor

Sources: [Tiptap](upstream/x-tiptap.md), [Tiptap 3 migration](upstream/guides-tiptap-3-migration.md).
The real UI export is RichTextEditor; the generated page's `TipTap` Import header is
not reliable. The editor instance from Tiptap useEditor owns state. Mantine provides
toolbar/content UI, not an independent value/onChange form component.

1. Install the source's required Tiptap 3 peers and only extensions corresponding to
   controls actually exposed. Import Tiptap package CSS after core.
2. In Next use the current Tiptap SSR-safe initialization (including immediatelyRender
   behavior as documented by the installed Tiptap version). Handle a not-yet-ready editor.
3. Match each control to its registered extension: text alignment, color/text-style,
   super/subscript, highlight, placeholder, tasks, tables, details and invisible
   characters are not all enabled merely by adding toolbar buttons.
4. Use Mantine's Link extension for its documented link shortcut integration; avoid
   duplicate extension registration when StarterKit already supplies an extension.
5. For images use getUploadImageExtension and a real onImageUpload returning a URL or
   image attributes. Handle rejection, ordering, pasted data URLs and alternative text.
6. Define stored format (JSON/HTML/Markdown), accepted schema, reset/record-switch and
   content synchronization without feedback loops. Validate/sanitize at the relevant
   rendering boundary for external content; styling alone doesn't do this.

Read source-code mode, custom controls, upload, table/detail and accessibility sections
when used. Test keyboard formatting, undo/redo, selection preservation, disabled
controls, failed uploads and persistence/reload. A successful toolbar click doesn't
verify that the content was saved by the domain owner.
