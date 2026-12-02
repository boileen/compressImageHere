import { describe, expect, it } from 'vitest'
import { centeredCrop, clampCrop, resizeCrop } from '../engine/cropGeometry.js'

describe('crop geometry', () => {
  it('starts with the whole image in freeform mode', () => {
    expect(centeredCrop(1200, 800, null)).toEqual({ x: 0, y: 0, w: 1200, h: 800 })
  })
  it('centers a square within a landscape image', () => {
    expect(centeredCrop(1200, 800, 1)).toEqual({ x: 200, y: 0, w: 800, h: 800 })
  })
  it('keeps the selection inside the source image', () => {
    expect(clampCrop({ x: 190, y: -20, w: 50, h: 30 }, 200, 100)).toEqual({ x: 150, y: 0, w: 50, h: 30 })
  })
  it('moves a selection without changing its dimensions', () => {
    expect(resizeCrop({ x: 10, y: 10, w: 50, h: 30 }, 'move', 200, 200, 100, 100, null)).toEqual({ x: 50, y: 70, w: 50, h: 30 })
  })
  it('resizes a locked square within bounds', () => {
    expect(resizeCrop({ x: 10, y: 10, w: 40, h: 40 }, 'se', 20, 20, 100, 100, 1)).toEqual({ x: 10, y: 10, w: 60, h: 60 })
  })
})
