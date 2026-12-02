import { describe, expect, it } from 'vitest'
import { resolveDimensions, toPixels, aspectRatio } from '../engine/dimensions.js'
import { nextQualityStep, scaleSequence, sizeGuard } from '../engine/compressor.js'

describe('toPixels', () => {
  it('converts physical units using DPI', () => {
    expect(toPixels({ value: 2, unit: 'INCH', dpi: 300 })).toBe(600)
    expect(toPixels({ value: 2.54, unit: 'CM', dpi: 300 })).toBe(300)
    expect(toPixels({ value: 25.4, unit: 'MM', dpi: 300 })).toBe(300)
  })

  it('uses the original dimension for percentages', () => {
    expect(toPixels({ value: 50, unit: '%', original: 4000 })).toBe(2000)
  })

  it('rejects empty and non-positive values', () => {
    expect(toPixels({ value: '', unit: 'PX' })).toBe(0)
    expect(toPixels({ value: -10, unit: 'PX' })).toBe(0)
  })
})

describe('resolveDimensions', () => {
  it('keeps both values when aspect lock is off', () => {
    expect(resolveDimensions({ width: 1000, height: 400, locked: false })).toEqual({ w: 1000, h: 400 })
  })

  it('derives height from width when locked', () => {
    expect(
      resolveDimensions({
        width: 1280,
        height: 720,
        unit: 'PX',
        locked: true,
        ratio: { w: 16, h: 9 },
        changed: 'width',
      }),
    ).toEqual({ w: 1280, h: 720 })
  })

  it('derives width from height when height is changed', () => {
    expect(
      resolveDimensions({
        width: 1920,
        height: 540,
        unit: 'PX',
        locked: true,
        ratio: { w: 16, h: 9 },
        changed: 'height',
      }),
    ).toEqual({ w: 960, h: 540 })
  })

  it('falls back to original aspect ratio', () => {
    expect(aspectRatio({ w: 4032, h: 3024 })).toEqual({ w: 4032, h: 3024 })
    expect(
      resolveDimensions({
        width: 1000,
        height: 999,
        locked: true,
        original: { w: 4032, h: 3024 },
        changed: 'width',
      }),
    ).toEqual({ w: 1000, h: 750 })
  })
})

describe('quality search decisions', () => {
  it('bisects the search range', () => {
    expect(nextQualityStep(0.05, 0.95)).toBeCloseTo(0.5)
    expect(nextQualityStep(0.05, 0.5)).toBeCloseTo(0.275)
    expect(nextQualityStep(0.5, 0.95)).toBeCloseTo(0.725)
  })

  it('uses fixed dimensions only in fixed mode', () => {
    expect(scaleSequence('fixed')).toEqual([1])
    expect(scaleSequence('auto')[0]).toBeCloseTo(0.9)
    expect(scaleSequence('scale')[0]).toBe(1)
  })
})

describe('sizeGuard', () => {
  const original = new File(['1234567890'], 'photo.jpg', { type: 'image/jpeg' })

  it('flags zero-byte output', () => {
    expect(sizeGuard({ blob: new Blob([]), originalFile: original })).toBe('zero-byte')
  })

  it('keeps the original when nothing changed and output is larger', () => {
    const larger = new Blob(['x'.repeat(20)], { type: 'image/jpeg' })
    expect(sizeGuard({ blob: larger, originalFile: original, changeRequested: false })).toBe('already-optimized')
  })

  it('accepts a larger output when the user requested a change', () => {
    const larger = new Blob(['x'.repeat(20)], { type: 'image/jpeg' })
    expect(sizeGuard({ blob: larger, originalFile: original, changeRequested: true })).toBe('ok')
  })
})
