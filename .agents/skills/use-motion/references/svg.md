# SVG Animation

Source: [React SVG animation](https://motion.dev/docs/react-svg-animation),
[SVG animation techniques](https://motion.dev/docs/svg-animation).

## Motion SVG elements

There is a `motion` counterpart for SVG elements:

```tsx
<motion.svg viewBox="0 0 100 100">
  <motion.circle cx={50} cy={50} r={20} />
  <motion.path d={path} />
</motion.svg>
```

Animate styles via `style` or `animate`; animate SVG attributes through the
attribute prop:

```tsx
<motion.circle
  cx={0}
  animate={{ cx: 50, fill: "#f00" }}
/>
```

## `viewBox`

`motion.svg` can animate `viewBox` for pan/zoom effects:

```tsx
<motion.svg
  viewBox="0 0 200 200"
  animate={{ viewBox: "100 0 200 200" }}
/>
```

## Transforms and attributes

SVG transform origins differ from HTML. Motion makes SVG `style` transforms behave
like HTML (around the element center). Set `transformBox: "view-box"` to restore the
native behavior.

`x`, `y` and `scale` style shortcuts render via `style`. To target actual SVG
attributes, use:

- `attrX`
- `attrY`
- `attrScale`

```tsx
<motion.rect attrX={0} animate={{ attrX: 100 }} />
```

Pass motion values through `style` for CSS styles, or through the attribute for SVG
attributes:

```tsx
<motion.circle cx={cx} style={{ opacity }} />
```

## Line drawing

Special progress values on `path`, `circle`, `ellipse`, `line`, `polygon`,
`polyline` and `rect`:

- `pathLength`: drawn length (0-1)
- `pathSpacing`: gap between segments
- `pathOffset`: segment start

```tsx
<motion.path
  d={d}
  initial={{ pathLength: 0 }}
  animate={{ pathLength: 1 }}
/>
```

## Path morphing

Animate the `d` attribute when both paths have the same number/type of commands:

```tsx
<motion.path
  d="M0,0 l0,10 l10,10"
  animate={{ d: "M0,0 l10,0 l10,10" }}
/>
```

For very different paths, use a third-party mixer such as Flubber via
`useTransform`'s `mixer` option. Do not assume arbitrary path pairs morph cleanly.

## SVG drag and viewBox

If an SVG uses a `viewBox` different from its rendered size, pointer movement must be
rescaled. Wrap it in `MotionConfig transformPagePoint={transformViewBoxPoint(ref)}`.

```tsx
<MotionConfig transformPagePoint={transformViewBoxPoint(svgRef)}>
  <svg ref={svgRef} viewBox="0 0 100 100" style={{ width: 200, height: 200 }}>
    <motion.circle drag />
  </svg>
</MotionConfig>
```

## Limitations

- Layout animations do not support SVG.
- SVG filter elements have no physical presence and do not receive gestures; put
  gestures on the parent and animate filters via variants.
- Animate attributes that the specific SVG element supports; verify the rendered
  output in the real WebView.
- Filters/path effects can be expensive; profile on low-powered devices.
