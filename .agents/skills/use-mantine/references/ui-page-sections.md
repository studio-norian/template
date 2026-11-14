# Page Sections Patterns

Source: [Page sections catalog](ui-catalog.md#page-sections), 30 patterns across 7
categories. Start with [adaptation workflow](ui-patterns.md).

| Category | Patterns | Selection guidance |
| --- | --- | --- |
| Hero headers | 6 | Bullets, left content, image background/right image, plain text and gradient title. Choose one primary message/action, correct heading level and readable background contrast. |
| Features | 5 | Asymmetrical icons, cards, grid, image icons and title layout. Replace marketing filler with actual capabilities and keep visual hierarchy consistent. |
| Authentication | 4 | Combined login/register, image page, titled form and forgot-password. Adapt form state/validation and connect the actual authentication service. |
| FAQ | 4 | Simple accordion, background, header and image layouts. Use real questions/content, accessible headings and manageable accordion expansion. |
| Contact | 3 | ContactUs, GetInTouch and GetInTouchSimple. Bind real submission, pending/error/success and contact destinations. |
| Error pages | 5 | Three not-found designs plus server-error/overload designs. Connect to the actual Next route/error boundary or native operation error; labels alone do not set HTTP status. |
| Banners | 3 | Cookies, email and image/action banner. Define dismissal/persistence and actual action; don't claim cookie policy or newsletter delivery from presentation alone. |

## Compose a page

Select a hero, one complementary features layout and optional FAQ/contact section,
then adapt spacing and typography to a single design. Avoid stacking all variants.
Use one page h1 with nested h2/h3 sections; change source Title order when embedding
a standalone demo deeper in the page. Replace demo images and set alt/decorative
semantics intentionally. Check mobile stacking and text over backgrounds in both schemes.

## Interactive sections in this project

- [AuthenticationForm](ui/authentication-form.md) includes Google/Twitter helpers
  locally, but no OAuth or backend. Use existing authentication flows if requested;
  preserve the project's static export/native/remote boundary.
- [ContactUs](ui/contact-us.md) and [GetInTouch](ui/get-in-touch.md) are compositions;
  provide validation, duplicate-submit handling, actual delivery and retry feedback.
- [NotFoundImage](ui/not-found-image.md) can inform `app/not-found.tsx`; follow installed
  Next.js docs for routing and image handling. A ServerError gallery component isn't
  automatically a functioning error.tsx reset boundary.
- [EmailBanner](ui/email-banner.md) needs real subscription behavior and state, not
  an inert styled input. Maintain its helper asset/style paths when copying.

These sections can also support desktop welcome/help/onboarding screens. Adapt copy,
density and navigation to that context rather than introducing unnecessary website
marketing structure into a desktop workflow.
