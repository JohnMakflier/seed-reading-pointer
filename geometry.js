// All measurements use CSS pixels relative to the viewport.
export function placement(column, fragments, clip, viewport, size, gap, rtl) {
  if (column.width <= 0 || column.height <= 0) return null;
  const left = column.left - size - gap;
  const right = column.right + gap;
  const x = (rtl ? [left, right] : [right, left]).find(
    edge => edge >= 0 && edge + size <= viewport.width
  );
  if (x === undefined) return null;

  // Wrapped text can span multiple lines. Follow the first visible fragment.
  for (const rect of fragments) {
    const top = Math.max(rect.top, clip.top, column.top, 0);
    const bottom = Math.min(rect.bottom, clip.bottom, column.bottom, viewport.height);
    const start = Math.max(rect.left, clip.left, column.left, 0);
    const end = Math.min(rect.right, clip.right, column.right, viewport.width);
    if (bottom <= top || end <= start) continue;
    const y = (top + bottom - size) / 2;
    if (y < 0 || y + size > viewport.height) continue;
    return { x, y };
  }
  return null;
}
