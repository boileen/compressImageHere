export const MAX_DIMENSION = 20000

function finiteNumber(value) {
  const parsed = Number.parseFloat(String(value ?? '').replace(/,/g, ''))
  return Number.isFinite(parsed) ? parsed : null
}

export function toPixels({ value, unit = 'PX', dpi = 300, original = 1 }) {
  const number = finiteNumber(value)
  if (number === null) return 0

  const source = Number.isFinite(original) && original > 0 ? original : 1
  const resolution = Number.isFinite(dpi) && dpi > 0 ? dpi : 300

  let pixels
  switch (String(unit).toUpperCase()) {
    case 'INCH':
    case 'IN':
      pixels = number * resolution
      break
    case 'CM':
      pixels = (number / 2.54) * resolution
      break
    case 'MM':
      pixels = (number / 25.4) * resolution
      break
    case '%':
      pixels = source * (number / 100)
      break
    case 'PX':
    default:
      pixels = number
      break
  }

  if (!Number.isFinite(pixels) || pixels <= 0) return 0
  return Math.min(MAX_DIMENSION, Math.max(1, Math.round(pixels)))
}

export function resolveDimensions({
  width,
  height,
  unit = 'PX',
  dpi = 300,
  locked = false,
  ratio,
  original,
  changed = 'width',
}) {
  const source = original || { w: 1, h: 1 }
  const w = toPixels({ value: width, unit, dpi, original: source.w })
  const h = toPixels({ value: height, unit, dpi, original: source.h })

  if (!locked || !w || !h) return { w, h }

  const activeRatio =
    ratio?.w && ratio?.h
      ? ratio
      : source.w && source.h
        ? { w: source.w, h: source.h }
        : null

  if (!activeRatio) return { w, h }

  if (changed === 'height') {
    return {
      w: Math.min(MAX_DIMENSION, Math.max(1, Math.round((h * activeRatio.w) / activeRatio.h))),
      h,
    }
  }

  return {
    w,
    h: Math.min(MAX_DIMENSION, Math.max(1, Math.round((w * activeRatio.h) / activeRatio.w))),
  }
}

export function aspectRatio(original) {
  if (!original?.w || !original?.h) return null
  return { w: original.w, h: original.h }
}
