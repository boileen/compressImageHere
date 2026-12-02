import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('../engine/decoder.js', () => ({ decodeImage: vi.fn() }))
import { decodeImage } from '../engine/decoder.js'
import { convertAdditional, supportsAvifEncoding } from '../engine/additionalConverters.js'

afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks() })

function mockCanvas(mime) {
  const context = { drawImage: vi.fn(), fillRect: vi.fn(), fillStyle: '' }
  const canvas = { getContext: () => context, toBlob: (callback) => callback(new Blob(['image'], { type: mime })) }
  vi.stubGlobal('document', { createElement: () => canvas })
  return { canvas, context }
}

describe('additional converters', () => {
  it('detects an AVIF encoder instead of accepting a PNG fallback', async () => {
    mockCanvas('image/png')
    expect(await supportsAvifEncoding()).toBe(false)
    mockCanvas('image/avif')
    expect(await supportsAvifEncoding()).toBe(true)
  })

  it('exports a real requested MIME and releases the bitmap', async () => {
    const close = vi.fn()
    decodeImage.mockResolvedValue({ bitmap: { close }, width: 200, height: 100 })
    const { context } = mockCanvas('image/avif')
    const result = await convertAdditional({ name: 'image.png' }, { kind: 'avif', format: 'avif' })
    expect(result.blob.type).toBe('image/avif')
    expect([result.width, result.height]).toEqual([200, 100])
    expect(context.drawImage).toHaveBeenCalled()
    expect(close).toHaveBeenCalledOnce()
  })

  it('rejects mislabeled browser fallbacks and closes the bitmap', async () => {
    const close = vi.fn()
    decodeImage.mockResolvedValue({ bitmap: { close }, width: 20, height: 10 })
    mockCanvas('image/png')
    await expect(convertAdditional({ name: 'image.jpg' }, { kind: 'avif', format: 'avif' })).rejects.toThrow('AVIF encoding is not supported')
    expect(close).toHaveBeenCalledOnce()
  })
})
