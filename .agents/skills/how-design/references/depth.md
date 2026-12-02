# Depth

Covers the "Creating Depth" part of *Refactoring UI*: light direction, raised
and inset elements, elevation, two-part shadows, flat depth and overlapping
layers.

Read this when:

- The UI feels flat or every element sits on the same plane.
- Shadows look dirty, heavy or arbitrary.
- Buttons, inputs and cards do not read as raised or inset.
- Modals and dropdowns do not feel closer than the page.
- A flat design needs depth without realistic shadows.
- Layers overlap awkwardly.

## 1. Emulate a light source

Some elements feel raised off the page; others feel inset. Creating this effect
requires one fundamental rule: **light comes from above**.

### Raised elements

Look at a raised panel in the real world:

- The top edge is lighter because it faces upward and receives more light.
- The bottom edge is darker because it faces away.
- The element casts a shadow below, blocking light from the surface.

The brain infers "raised" from those cues.

### Inset elements

Look at an inset panel:

- There is a shadow at the top because the lip above blocks light.
- The bottom edge is lighter because it faces upward.
- The area above the recess blocks light from reaching the top.

The brain infers "inset" from the reversed pattern.

### The rule

| Element | Top edge | Bottom edge | Shadow |
| --- | --- | --- | --- |
| Raised | Lighter | Darker or hidden | Below |
| Inset | Darker / shadowed | Lighter | Above, inside |
| Flat | Same | Same | None or minimal |

Do not mix cues. A raised card with a light bottom edge and a shadow above reads
as physically inconsistent.

## 2. Raised elements

To make an element feel raised:

1. Reveal a little of the top edge and hide the bottom edge. People generally
   look slightly downward at screens, so the top edge is the one you see.
2. Make the top edge slightly lighter than the face of the element, usually with
   a top border or an inset box shadow with a slight positive vertical offset.
3. Add a small dark shadow below the element, with a slight vertical offset and
   a tight blur.

```css
.raised {
  background: hsl(220 14% 96%);
  box-shadow:
    inset 0 1px 0 hsl(220 20% 99%),
    0 1px 2px hsl(220 20% 10% / 0.12);
}
```

### Hand-pick the highlight

Choose the lighter color by hand instead of using semi-transparent white for
best results. Overlaying white can suck saturation out of the underlying color
and make the edge look chalky.

### Keep the shadow sharp

Do not get carried away with the blur radius. A couple of pixels is usually
plenty for a raised control. These shadows should have relatively sharp edges,
like the shadow cast by the bottom of a wall outlet or window frame.

### Failure modes

- A large, soft shadow under a small button, making it float too high.
- A white inset highlight that desaturates a colored button.
- A shadow that extends above the element as well as below.
- A raised card with no top highlight and a blurry halo.

## 3. Inset elements

To make an element feel recessed:

1. Reveal the bottom edge, which faces upward and catches light. Use a bottom
   border or an inset shadow with a negative vertical offset.
2. Add a small dark inset shadow at the top with a slight positive vertical
   offset, so it does not poke through at the bottom.

```css
.inset {
  background: hsl(220 14% 94%);
  box-shadow:
    inset 0 1px 2px hsl(220 20% 10% / 0.16),
    inset 0 -1px 0 hsl(220 20% 99%);
}
```

This treatment works for text inputs, checkboxes, wells, pressed buttons and
recessed panels.

### Failure modes

- An input with a drop shadow below, making it look raised.
- An inset shadow that wraps all the way around, making a hollow tube.
- A recessed panel with a light top edge and a dark bottom edge.
- Using a border plus a shadow plus a gradient when one cue would suffice.

## 4. Do not get carried away

Once you understand light simulation, it is tempting to tinker for hours and
make interfaces photo-realistic. That usually produces busy, unclear UI.

Borrow a few visual cues from the real world to add depth; do not try to make
things look photographic. A subtle highlight and a small shadow are often
enough.

### Agent procedure

- Decide whether the element is raised, inset or flat before styling it.
- Apply one highlight and one shadow consistent with that decision.
- Keep blur small for controls; increase it only for elevation.
- Check the element on light and dark surfaces.
- Remove any cue that does not change the perceived depth.

## 5. Use shadows to convey elevation

Shadows are more than decoration. Used thoughtfully, they position elements on a
virtual z-axis:

- Small shadows with a tight blur radius feel only slightly raised.
- Larger shadows with a higher blur radius feel closer to the user.
- The closer something feels, the more it attracts focus.

### Elevation roles

| Level | Shadow character | Typical element |
| --- | --- | --- |
| 0 | None | Page content, flat sections |
| 1 | Tight, subtle | Buttons, small cards, sticky headers |
| 2 | Medium | Raised cards, popovers |
| 3 | Larger | Dropdowns, menus, tooltips |
| 4 | Large | Drawers, side panels |
| 5 | Largest | Modals, dialogs, command palettes |

### A five-step shadow scale

A practical starting point, adapted to the surface:

```css
--shadow-1: 0 1px 3px hsl(220 20% 10% / 0.2);
--shadow-2: 0 4px 6px hsl(220 20% 10% / 0.2);
--shadow-3: 0 5px 15px hsl(220 20% 10% / 0.2);
--shadow-4: 0 10px 24px hsl(220 20% 10% / 0.2);
--shadow-5: 0 15px 35px hsl(220 20% 10% / 0.2);
```

The exact alpha depends on the background. A 0.2 black shadow on a dark surface
may be invisible or muddy; on a bright surface it may be too strong. Tint the
shadow toward the surface hue rather than using pure black.

### Combining shadows with interaction

Shadows can communicate state:

- When a user starts dragging a list item, add a shadow so it pops above the
  other items and feels draggable.
- When a user presses a button, switch to a smaller shadow or remove it, so the
  button feels pressed into the page.
- On hover, a slight elevation increase can signal interactivity, but do not
  make every hover jump.

### Think z-axis, not shadow

When choosing a shadow, do not ask "which shadow looks nice?" Ask "where should
this element sit relative to the page?" Then assign the elevation token.

### Failure modes

- Every card has the same shadow, so elevation carries no meaning.
- A modal with a smaller shadow than a dropdown.
- Buttons that float like modals.
- A shadow so large it creates a grey halo around the element.
- Using shadows on flat surfaces where a background change would be cleaner.

## 6. Shadows can have two parts

A natural shadow often uses two layers, each with a job:

1. **Direct-light shadow:** larger and softer, with a considerable vertical
   offset and large blur. It simulates the shadow cast behind an object by a
   direct light source.
2. **Ambient shadow:** tighter and darker, with less vertical offset and a
   smaller blur. It simulates the shadowed area underneath an object where even
   ambient light has a hard time reaching.

```css
.two-part {
  box-shadow:
    0 10px 20px hsl(220 20% 10% / 0.12),
    0 2px 4px hsl(220 20% 10% / 0.14);
}
```

Using two shadows gives more control: the larger shadow can stay subtle while
the contact shadow keeps the edges defined.

### Accounting for elevation

As an object gets farther from a surface, the small, dark ambient shadow slowly
disappears. Try it with an object on your desk: close to the surface, the
contact shadow is distinct; farther away, it fades.

So:

- Lowest elevation: both shadows are distinct.
- Medium elevation: ambient shadow is subtler.
- Highest elevation: ambient shadow is almost or completely invisible; the
  larger direct-light shadow dominates.

### Failure modes

- Two heavy shadows stacked, making a dark halo.
- The same two-part shadow at every elevation.
- A tight black contact shadow on a modal floating far above the page.
- Two shadows with the same offset and blur, adding cost without realism.

## 7. Even flat designs can have depth

"Flat design" usually means no shadows, gradients or realistic light effects.
But effective flat designs still convey depth, just with different cues.

### Depth with color

In general, especially within shades of the same color:

- Lighter objects feel closer.
- Darker objects feel farther away or inset.

Make an element lighter than the background to feel raised, or darker to feel
inset like a well. This applies to non-flat designs too; color is another depth
tool.

### Solid shadows

Short, vertically offset shadows with no blur radius can communicate depth while
preserving a flat aesthetic:

```css
.flat-raised {
  box-shadow: 0 2px 0 hsl(220 20% 10% / 0.18);
}
```

A card or button stands off the page without a soft, realistic shadow.

### Overlap elements to create layers

One of the most effective depth techniques is overlap. Instead of containing a
card entirely within another element, offset it so it crosses a background
transition. You can also make an element taller than its parent so it overlaps
on both sides.

Overlap works for small components too, such as carousel controls that sit half
on the image and half on the page.

### Overlapping images

Overlapping images can clash. A simple trick is to give each image an "invisible
border" that matches the background color, creating a consistent gap:

```css
.overlap img {
  border: 4px solid var(--surface);
}
```

You keep the layered appearance without the clash.

### Agent procedure

- Choose a depth strategy: realistic shadows, flat color contrast, solid
  shadows, overlap or a combination.
- Use lighter/darker surfaces consistently with the light source.
- Use overlap to create layers only where it clarifies hierarchy.
- Give overlapping images a background-colored border.
- Check the design in dark mode; color-based depth often reverses or disappears.

### Failure modes

- A flat UI with no depth cues at all, so everything merges.
- A realistic shadow in an otherwise flat design.
- Overlapping cards with no gap, creating a muddy collision.
- Relying only on shadows in dark mode, where they are barely visible.
- Overlap used decoratively, obscuring content.

## Depth Checklist

- [ ] The UI has a consistent light source from above.
- [ ] Raised elements have a light top edge and a shadow below.
- [ ] Inset elements have a top shadow and a light bottom edge.
- [ ] Elevation levels are meaningful and limited to about five.
- [ ] Shadows are subtle, tinted to the surface and appropriate to elevation.
- [ ] Two-part shadows are used where natural depth matters.
- [ ] Interactive states change elevation intentionally.
- [ ] Flat designs use color, solid shadows or overlap for depth.
- [ ] Overlapping images have a consistent gap or border.
- [ ] Dark mode still communicates depth.

## Related References

- [Color](color.md) for light/dark surfaces and tinted shadows.
- [Finishing touches](finishing-touches.md) for fewer borders and accent
  details.
- [Images](images.md) for overlapping images and user content.
