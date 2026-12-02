const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

export function clampCrop(rect, width, height) {
  const w = clamp(Math.round(Number(rect.w) || 1), 1, width)
  const h = clamp(Math.round(Number(rect.h) || 1), 1, height)
  return {
    x: clamp(Math.round(Number(rect.x) || 0), 0, width - w),
    y: clamp(Math.round(Number(rect.y) || 0), 0, height - h),
    w,
    h,
  }
}

export function centeredCrop(width, height, ratio) {
  if (!ratio) return { x: 0, y: 0, w: width, h: height }
  const w = Math.min(width, Math.max(1, Math.round(height * ratio)))
  const h = Math.min(height, Math.max(1, Math.round(w / ratio)))
  return { x: Math.floor((width - w) / 2), y: Math.floor((height - h) / 2), w, h }
}

export function resizeCrop(rect, handle, dx, dy, width, height, ratio) {
  if (handle === 'move') return clampCrop({ ...rect, x: rect.x + dx, y: rect.y + dy }, width, height)
  const left = handle.includes('w'), right = handle.includes('e')
  const top = handle.includes('n'), bottom = handle.includes('s')
  let x1 = rect.x, y1 = rect.y, x2 = rect.x + rect.w, y2 = rect.y + rect.h
  if (left) x1 = clamp(x1 + dx, 0, x2 - 1)
  if (right) x2 = clamp(x2 + dx, x1 + 1, width)
  if (top) y1 = clamp(y1 + dy, 0, y2 - 1)
  if (bottom) y2 = clamp(y2 + dy, y1 + 1, height)
  if (ratio) {
    let w = x2 - x1, h = y2 - y1
    if ((left || right) && !(top || bottom)) h = w / ratio
    else if ((top || bottom) && !(left || right)) w = h * ratio
    else if (Math.abs(dx) >= Math.abs(dy) * ratio) h = w / ratio
    else w = h * ratio
    const maxW = left ? x2 : width - x1
    const maxH = top ? y2 : height - y1
    w = Math.max(1, Math.min(w, maxW, maxH * ratio))
    h = Math.max(1, Math.min(w / ratio, maxH))
    if (left) x1 = x2 - w; else x2 = x1 + w
    if (top) y1 = y2 - h; else y2 = y1 + h
  }
  return clampCrop({ x: x1, y: y1, w: x2 - x1, h: y2 - y1 }, width, height)
}
