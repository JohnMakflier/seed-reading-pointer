import { placement } from "./geometry.js";

// Intersect scrollable ancestors so a clipped line cannot keep a stale marker.
function visibleArea(target, view, viewport) {
  const clip = { top: 0, left: 0, right: viewport.width, bottom: viewport.height };
  for (let parent = target.parentElement; parent; parent = parent.parentElement) {
    const style = view.getComputedStyle(parent);
    if (style.overflowX === "visible" && style.overflowY === "visible") continue;
    const box = parent.getBoundingClientRect();
    if (style.overflowX !== "visible") {
      const left = box.left + parent.clientLeft;
      clip.left = Math.max(clip.left, left);
      clip.right = Math.min(clip.right, left + parent.clientWidth);
    }
    if (style.overflowY !== "visible") {
      const top = box.top + parent.clientTop;
      clip.top = Math.max(clip.top, top);
      clip.bottom = Math.min(clip.bottom, top + parent.clientHeight);
    }
  }
  return clip;
}

/**
 * Place a decorative marker outside a text column. Reserve a margin on at
 * least one side. The caller supplies semantic highlights and reading controls.
 */
export function createReadingPointer(column, { size = 16, gap = 8 } = {}) {
  const doc = column?.ownerDocument;
  const view = doc?.defaultView;
  if (!view || !(column instanceof view.Element) || !doc.body) {
    throw new TypeError("Provide a text column after the document body exists.");
  }
  if (!Number.isFinite(size) || size <= 0 || !Number.isFinite(gap) || gap < 0) {
    throw new RangeError("Use a positive size and a nonnegative gap.");
  }

  const dot = doc.createElement("span");
  dot.className = "seed-reading-pointer";
  dot.setAttribute("aria-hidden", "true");
  Object.assign(dot.style, {
    position: "fixed", top: "0", left: "0", display: "none",
    pointerEvents: "none", boxSizing: "border-box", borderRadius: "50%",
    width: size + "px", height: size + "px", background: "var(--seed-pointer-color, #16748a)"
  });
  doc.body.append(dot);
  let target = null;
  let frame = null;
  let closed = false;

  function draw() {
    frame = null;
    if (!target || !target.isConnected || !column.contains(target)) {
      clear();
      return;
    }
    const root = doc.documentElement;
    const viewport = { width: root.clientWidth, height: root.clientHeight };
    const point = view.getComputedStyle(target).visibility === "visible" && placement(
      column.getBoundingClientRect(), target.getClientRects(),
      visibleArea(target, view, viewport), viewport, size, gap,
      view.getComputedStyle(column).direction === "rtl"
    );
    dot.style.display = point ? "block" : "none";
    if (point) dot.style.transform = "translate(" + point.x + "px," + point.y + "px)";
  }

  function refresh() {
    if (!closed && target && frame === null) frame = view.requestAnimationFrame(draw);
  }

  const resize = new view.ResizeObserver(refresh);
  const changes = new view.MutationObserver(refresh);
  resize.observe(column);
  changes.observe(column, { subtree: true, attributes: true, childList: true, characterData: true });
  view.addEventListener("scroll", refresh, true);
  view.addEventListener("resize", refresh);
  doc.fonts?.addEventListener("loadingdone", refresh);

  function clear() {
    if (target) resize.unobserve(target);
    target = null;
    if (frame !== null) view.cancelAnimationFrame(frame);
    frame = null;
    dot.style.display = "none";
  }

  function pointTo(element) {
    if (closed) throw new Error("Reading pointer has been destroyed.");
    if (!(element instanceof view.Element) || element === column || !column.contains(element)) {
      throw new TypeError("Target must be an element inside the text column.");
    }
    clear();
    target = element;
    resize.observe(target);
    refresh();
  }

  function destroy() {
    if (closed) return;
    closed = true;
    clear();
    resize.disconnect();
    changes.disconnect();
    view.removeEventListener("scroll", refresh, true);
    view.removeEventListener("resize", refresh);
    doc.fonts?.removeEventListener("loadingdone", refresh);
    dot.remove();
  }

  return { pointTo, clear, refresh, destroy };
}
