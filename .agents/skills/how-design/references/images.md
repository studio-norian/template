# Images

Covers the "Working with Images" part of *Refactoring UI*: photo quality, text
contrast over images, intended asset sizes and user-uploaded content.

Read this when:

- A hero or card uses a background image behind text.
- Icons look chunky when enlarged or fuzzy when shrunk.
- A screenshot is unreadable at its display size.
- Avatars, thumbnails or user uploads break the layout.
- A user image bleeds into a background.

## 1. Use good photos

Bad photos ruin a design even when everything else is strong. If the design
needs photography and you are not a skilled photographer, there are two reliable
options:

1. **Hire a professional photographer.** For specific product or brand imagery,
   lighting, composition and color are skills that take years. An expensive
   camera does not replace them.
2. **Use high-quality stock photography.** For generic needs, purchase stock or
   use a reputable free source. Choose images with consistent lighting, color
   temperature and composition.

Do not design with placeholder images and assume you can replace them with
smartphone photos later. It rarely works: the composition, crop and color will
change, and the design will fall apart.

### Agent procedure

- Decide the role of the image: atmosphere, product proof, person, place or
  illustration.
- Choose images with consistent lighting and color temperature.
- Check the crop at every aspect ratio the design uses.
- Do not use an image that is too small for its display size.
- If suitable imagery is unavailable, use a deliberate illustration or a strong
  typographic layout instead of a weak photo.

### Failure modes

- A hero built around a placeholder that will never be replaced.
- Mixed stock photos with different lighting and color casts.
- A low-resolution image stretched across a wide hero.
- A photo that fights the interface's color palette.

## 2. Text needs consistent contrast over images

A headline over a hero image often fails because no single text color works over
both the light and dark areas of the photo. The problem is not the text; it is
the image's dynamic range.

White text looks great in dark areas but disappears in light areas. Dark text
works in light areas but disappears in dark areas.

The solution is to reduce the image's dynamics so contrast between text and
background is consistent. There are four techniques.

### Add an overlay

Place a semi-transparent overlay between the image and the text:

- A black overlay tones down light areas and helps light text stand out.
- A white overlay brightens dark areas and helps dark text stand out.

```css
.hero::before {
  content: "";
  position: absolute;
  inset: 0;
  background: hsl(220 30% 10% / 0.45);
}

.hero__content {
  position: relative;
  color: white;
}
```

An overlay affects the whole image, not just the problem areas. That is its
trade-off: it is simple and consistent, but it can make the image feel flat.

### Lower the image contrast

Lowering the image's contrast reduces the difference between its light and dark
areas, making text contrast more consistent. Because this changes the overall
lightness, adjust brightness to compensate.

```css
.hero img {
  filter: contrast(0.8) brightness(0.95);
}
```

This gives more control than an overlay but still affects the whole image.

### Colorize the image

Colorizing with a single color can help text stand out and tie the image to the
brand. A typical three-step process:

1. Lower the image contrast to balance it.
2. Desaturate the image to remove existing color.
3. Add a solid fill using the `multiply` blend mode.

```css
.colorized {
  background: var(--brand);
}

.colorized img {
  filter: grayscale(1) contrast(0.85);
  mix-blend-mode: multiply;
}
```

This works well for brand-colored hero sections and duotone treatments. Check
that the resulting contrast is sufficient across the whole image, not just the
center.

### Add a text shadow

A soft text shadow can increase contrast only where needed, preserving more of
the image's dynamics. It should look like a subtle glow, not a hard drop shadow:

```css
.hero__title {
  text-shadow: 0 0 24px hsl(220 30% 10% / 0.45);
}
```

Use a large blur radius and no offset. Combining a modest image contrast
reduction with a text shadow often preserves more image character than a heavy
overlay.

### Choosing a technique

| Technique | Best for | Trade-off |
| --- | --- | --- |
| Overlay | Fast, consistent contrast | Flattens the image |
| Lower contrast | Preserving image detail | Can look washed out |
| Colorize | Brand cohesion, duotone | Changes the image's color |
| Text shadow | Preserving dynamics | Can look glowy if overdone |
| Combination | Difficult images | More tuning required |

Always test the actual text at the actual size over the lightest and darkest
parts of the image. A single average contrast check is not enough.

### Failure modes

- White text over a photo with bright sky, unreadable at the top.
- A black overlay so heavy the image is invisible.
- A text shadow with a hard offset that looks like 1990s web design.
- Checking contrast over the center of the image only.
- Forgetting mobile crops, where the bright area may move behind the text.

## 3. Everything has an intended size

Scaling bitmap images larger than their original size makes them fuzzy. But
there are other scaling mistakes that are less obvious, even with vector assets.

### Do not scale up icons

SVG icons do not lose quality when enlarged, but icons drawn for 16-24px do not
look professional at 3-4x their intended size. They lack detail and feel
disproportionately chunky.

If you need a larger icon presence, do not simply scale a small icon. Options:

- Use an icon set drawn for the larger size.
- Enclose the small icon in a shape with a background color, keeping the icon
  near its intended size.
- Use an illustration instead.
- Reduce the icon's prominence and let typography carry the section.

```html
<div class="icon-badge">
  <svg class="icon" aria-hidden="true">...</svg>
</div>
```

```css
.icon-badge {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: var(--primary-100);
  color: var(--primary-700);
}

.icon-badge .icon {
  width: 20px;
  height: 20px;
}
```

### Do not scale down screenshots

A full-size screenshot shrunk by 70% crams too much detail into too little
space. A 16px font becomes roughly 4px, and visitors squint to read it.

Better options:

- Take the screenshot at a smaller layout size, such as tablet width, and give
  it enough space.
- Take a partial screenshot that shows the important area without scaling.
- Draw a simplified version of the UI, removing detail and replacing small text
  with lines.
- Crop to a key interaction rather than showing the whole app.

### Do not scale down icons either

Icons intended for larger sizes look choppy or fuzzy when shrunk. The extreme
example is a favicon: shrinking a 128px logo to 16px turns detail into mush.

Redraw a simplified version at the target size so you control the compromises.
This applies to favicons, app icons, small logos, status icons and dense toolbar
icons.

### Intended-size table

| Asset | Intended size | Rule |
| --- | --- | --- |
| UI icon | 16-24px | Use a set drawn for that range |
| Feature icon | 32-48px | Use a larger drawing or enclose a small icon |
| Favicon | 16-32px | Redraw simplified, not shrink |
| Hero illustration | Large | Use vector or high-resolution source |
| Screenshot | Display size | Capture at a size close to display |
| Photo | Display size or larger | Never upscale beyond source |
| Avatar | 24-64px | Crop and size intentionally |
| Logo | Varies | Use a size-specific lockup |

### Agent procedure

- Identify the asset's intended size before placing it.
- Choose a source drawn for that size, not a scaled version.
- For icons, prefer the correct size from the set.
- For screenshots, capture at the display size or simplify.
- For logos and favicons, create size-specific variants.
- Check on high-DPI displays as well as standard ones.

### Failure modes

- A 24px icon blown up to 96px in a feature section.
- A desktop screenshot shrunk to fit a 300px card.
- A detailed logo used as a 16px favicon.
- A 48px icon set scaled down to 16px in a toolbar.
- Using the same icon size everywhere because the set only has one size.

## 4. Beware user-uploaded content

With user-uploaded images, you cannot control contrast, color, crop or quality.
You can still protect the layout.

### Control shape and size

Displaying images at their intrinsic aspect ratio can throw off a layout,
especially when many images appear at once. Center user images inside fixed
containers and crop anything that does not fit.

```css
.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.thumbnail {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
}
```

`object-fit: cover` preserves the aspect ratio while filling the container. The
same effect can be achieved with a background image and
`background-size: cover`.

### Prevent background bleed

When a user image has a background color similar to the UI background, the
image and the page can bleed together, making the image lose its shape.

Do not solve this with a normal border; borders often clash with the image's
colors. Prefer:

- A subtle inner box shadow.
- A semi-transparent inner border.
- A neutral surface behind the image.

```css
.user-image {
  box-shadow: inset 0 0 0 1px hsl(220 20% 10% / 0.08);
}
```

Most people barely notice the shadow, but it preserves the image boundary.

### Other user-content protections

- Enforce a minimum and maximum display size.
- Use a neutral placeholder while loading.
- Handle broken images with a fallback.
- Do not let a transparent PNG merge into the background.
- Do not assume a landscape or portrait orientation.
- Provide alt text or mark decorative images appropriately.
- Check extreme aspect ratios and very light/dark images.

### Failure modes

- A grid of user photos at their intrinsic sizes, producing a ragged layout.
- A white logo on a white card with no boundary.
- A heavy border around every avatar that clashes with the image.
- A broken image icon taking over the layout.
- Text over a user-uploaded cover image with no overlay.

## Images Checklist

- [ ] Photography is high quality and consistent in lighting and color.
- [ ] No placeholder is expected to be replaced by a smartphone photo later.
- [ ] Text over images has consistent contrast across the whole image.
- [ ] The overlay/contrast/colorize/shadow choice is deliberate.
- [ ] Icons are used at their intended size, not blown up or shrunk.
- [ ] Screenshots are captured at a readable display size or simplified.
- [ ] Logos and favicons have size-specific variants.
- [ ] User images use fixed containers and `object-fit: cover`.
- [ ] User images have a boundary that prevents background bleed.
- [ ] Broken, loading and extreme-aspect-ratio images are handled.

## Related References

- [Color](color.md) for overlays and contrast.
- [Depth](depth.md) for overlapping images and layered compositions.
- [Finishing touches](finishing-touches.md) for empty-state illustrations.
