// Serialized by Playwright. Keep this function independent of the Node environment.
export function measureSpacing(state = "entry") {
  const findings = [];
  const root = document.documentElement;
  const width = root.clientWidth;
  const page = matchMedia("(min-width: 62em)").matches
    ? 32
    : matchMedia("(min-width: 48em)").matches
      ? 24
      : 16;
  const styles = new Map();
  function style(node) {
    if (!styles.has(node)) styles.set(node, getComputedStyle(node));
    return styles.get(node);
  }
  function painted(node) {
    const css = style(node);
    if (parseFloat(css.borderLeftWidth) && parseFloat(css.borderRightWidth))
      return true;
    const color = css.backgroundColor;
    if (color === "rgba(0, 0, 0, 0)") return false;
    for (
      let parent = node.parentElement;
      parent;
      parent = parent.parentElement
    ) {
      const bg = style(parent).backgroundColor;
      if (bg !== "rgba(0, 0, 0, 0)") return bg !== color;
    }
    return true;
  }
  function role(node) {
    if (Object.hasOwn(minima, node.dataset?.spacing))
      return node.dataset.spacing;
    if (!painted(node)) return null;
    if (node.matches('[role="alert"],[role="status"]')) return "alert";
    if (node.matches('button,a,[role="button"],[role="tab"]')) return "button";
    if (node.matches('li,label,[role="row"],[role="option"]')) return "row";
    if (
      node.matches(
        'article,aside,section,dialog,form,fieldset,[role="dialog"],.mantine-Card-root,.mantine-Paper-root',
      )
    )
      return "card";
    return null;
  }
  const minima = {
    page,
    card: 16,
    form: 16,
    button: 12,
    alert: 12,
    row: 12,
    section: 24,
  };
  function report(node, kind, distances) {
    const minimum = minima[kind];
    const gap = Math.min(...Object.values(distances));
    if (gap + 0.5 >= minimum) return;
    const side = Object.keys(distances).find((key) => distances[key] === gap);
    const target =
      node.localName +
      (node.id ? "#" + node.id : "") +
      (node.classList.length ? "." + node.classList[0] : "") +
      (node.id || node === document.body
        ? ""
        : ":nth-child(" +
          (Array.prototype.indexOf.call(node.parentElement.children, node) +
            1) +
          ")");
    findings.push({
      state,
      target,
      kind,
      side,
      actual: Math.round(gap * 10) / 10,
      minimum,
      severity: gap < minimum / 2 ? "blocker" : "review",
    });
  }
  // Measure glyph line boxes, including wrapped labels in nested Mantine slots.
  const bounds = new Map();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    const text = walker.currentNode;
    const owner = text.parentElement;
    if (
      !text.data.trim() ||
      owner.closest("script,style,svg,option,template,[hidden],[inert]") ||
      !owner.checkVisibility({
        opacityProperty: true,
        visibilityProperty: true,
      })
    )
      continue;
    range.selectNodeContents(text);
    for (const box of range.getClientRects()) {
      if (
        box.width <= 1 ||
        box.height <= 1 ||
        box.right <= 0 ||
        box.left >= width
      )
        continue;
      let { left, right } = box;
      for (let n = owner; n && n !== root; n = n.parentElement) {
        const css = style(n);
        if (
          css.clipPath === "inset(50%)" ||
          (css.clip && css.clip !== "auto") ||
          css.opacity === "0"
        )
          break;
        // Range also includes the invisible tail of truncated NavLink labels.
        if (css.textOverflow === "ellipsis" && css.overflowX !== "visible") {
          const clip = n.getBoundingClientRect();
          left = Math.max(left, clip.left);
          right = Math.min(right, clip.right);
          if (right <= left) break;
        }
        const edge = bounds.get(n) ?? {
          left: Infinity,
          right: -Infinity,
          top: Infinity,
          bottom: -Infinity,
        };
        edge.left = Math.min(edge.left, left);
        edge.right = Math.max(edge.right, right);
        edge.top = Math.min(edge.top, box.top);
        edge.bottom = Math.max(edge.bottom, box.bottom);
        bounds.set(n, edge);
      }
    }
  }
  for (const [node, box] of bounds) {
    if (node === document.body) {
      report(node, "page", { left: box.left, right: width - box.right });
      continue;
    }
    const kind = role(node);
    if (!Object.hasOwn(minima, kind)) continue;
    const rect = node.getBoundingClientRect();
    if (kind === "section") {
      const prev = node.previousElementSibling;
      if (prev?.matches('[data-spacing="section"]')) {
        const before = prev.getBoundingClientRect();
        if (
          before.right > rect.left &&
          before.left < rect.right &&
          before.height
        )
          report(node, kind, { top: rect.top - before.bottom });
      }
      continue;
    }
    if (!rect.width || !rect.height) continue;
    const css = style(node);
    const distances = {
      left: box.left - rect.left - parseFloat(css.borderLeftWidth),
      right: rect.right - box.right - parseFloat(css.borderRightWidth),
    };
    if (["alert", "card", "form"].includes(kind)) {
      distances.top = box.top - rect.top - parseFloat(css.borderTopWidth);
      distances.bottom =
        rect.bottom - box.bottom - parseFloat(css.borderBottomWidth);
    }
    report(node, kind, distances);
  }
  return findings;
}

export async function auditSpacing(page) {
  const findings = await page.evaluate(measureSpacing);
  const samples = { hover: 0, focus: 0 };
  const controls = page.locator(
    'button:visible,a[href]:visible,[role="button"]:visible,[role="row"]:visible,[role="option"]:visible,[role="tab"]:visible,[data-spacing="row"]:visible',
  );
  const indices = await controls.evaluateAll((nodes) => {
    const seen = new Set(),
      sample = [];
    for (const [i, node] of nodes.entries()) {
      if (node.matches(":disabled") || !node.textContent.trim()) continue;
      const rect = node.getBoundingClientRect();
      if (rect.right <= 0 || rect.left >= innerWidth || node.closest("[inert]"))
        continue;
      const key = [
        node.tagName,
        node.className,
        node.parentElement?.className,
        node.getAttribute("role"),
        node.getAttribute("aria-pressed"),
      ].join("|");
      if (seen.has(key)) continue;
      seen.add(key);
      sample.push(i);
      if (sample.length === 12) break;
    }
    return sample;
  });
  async function sample(state) {
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
    samples[state]++;
    findings.push(...(await page.evaluate(measureSpacing, state)));
  }
  for (const i of indices) {
    const control = controls.nth(i);
    try {
      await control.hover({ timeout: 800 });
    } catch (error) {
      if (error.name !== "TimeoutError") throw error;
      continue;
    }
    await sample("hover");
  }
  await page.mouse.move(0, 0);
  for (let step = 0; step < Math.min(6, indices.length); step++) {
    await page.keyboard.press("Tab");
    await sample("focus");
  }
  return {
    samples,
    findings: [
      ...new Map(findings.map((f) => [JSON.stringify(f), f])).values(),
    ],
  };
}
