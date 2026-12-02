import { DecodeError } from './errors.js'

const PAPER = {
  digital: { w: 0, h: 0 },
  '4r': { w: 1200, h: 1800 },
  a4: { w: 2480, h: 3508 },
}

function spacingFor(dpi) {
  return Math.max(2, Math.round((4 / 25.4) * (Number(dpi) || 300)))
}

export function drawCrop(ctx, bitmap, targetW, targetH, crop = {}) {
  // Manual white fill only: when disabled, transparent edges stay transparent.
  if (crop.whiteFill === false) {
    ctx.clearRect(0, 0, targetW, targetH)
  } else {
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 0, targetW, targetH)
  }

  const zoom = Number.isFinite(crop.zoom) && crop.zoom > 0 ? crop.zoom : 1
  const rotation = ((Number(crop.rotation) || 0) * Math.PI) / 180
  const cos = Math.abs(Math.cos(rotation))
  const sin = Math.abs(Math.sin(rotation))
  const rotatedW = bitmap.width * cos + bitmap.height * sin
  const rotatedH = bitmap.width * sin + bitmap.height * cos
  const scale = Math.max(targetW / rotatedW, targetH / rotatedH) * zoom

  const offsetX = (Number(crop.x) || 0) * targetW
  const offsetY = (Number(crop.y) || 0) * targetH

  ctx.save()
  ctx.translate(targetW / 2 + offsetX, targetH / 2 + offsetY)
  ctx.rotate(rotation)
  ctx.scale(scale, scale)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, -bitmap.width / 2, -bitmap.height / 2)
  ctx.restore()
}

export async function cropToBitmap({ bitmap, template, crop = {} }) {
  if (!bitmap) throw new DecodeError('Load a photo before creating a passport image.')
  const targetW = Math.max(1, Math.round(template?.w || 600))
  const targetH = Math.max(1, Math.round(template?.h || 600))
  const canvas = document.createElement('canvas')
  canvas.width = targetW
  canvas.height = targetH
  drawCrop(canvas.getContext('2d'), bitmap, targetW, targetH, crop)
  return createImageBitmap(canvas)
}

function canvasToPng(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob?.size ? resolve(blob) : reject(new DecodeError('Print sheet encoding failed.'))),
      'image/png',
    )
  })
}

export async function buildSheet({ bitmap, template, paper = '4r', dpi = 300, crop = {} }) {
  if (!bitmap) throw new DecodeError('Load a photo before creating a print sheet.')
  const tileW = Math.max(1, Math.round(template?.w || 600))
  const tileH = Math.max(1, Math.round(template?.h || 600))
  const preset = PAPER[paper] || PAPER['4r']

  if (!preset.w || !preset.h) {
    const canvas = document.createElement('canvas')
    canvas.width = tileW
    canvas.height = tileH
    drawCrop(canvas.getContext('2d'), bitmap, tileW, tileH, crop)
    return canvasToPng(canvas)
  }

  const paperW = preset.w
  const paperH = preset.h
  const gap = spacingFor(dpi)
  const cols = Math.max(1, Math.floor((paperW + gap) / (tileW + gap)))
  const rows = Math.max(1, Math.floor((paperH + gap) / (tileH + gap)))
  const usedW = cols * tileW + (cols - 1) * gap
  const usedH = rows * tileH + (rows - 1) * gap
  const startX = Math.floor((paperW - usedW) / 2)
  const startY = Math.floor((paperH - usedH) / 2)

  const canvas = document.createElement('canvas')
  canvas.width = paperW
  canvas.height = paperH
  const ctx = canvas.getContext('2d', { alpha: false })
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, paperW, paperH)

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const x = startX + col * (tileW + gap)
      const y = startY + row * (tileH + gap)
      ctx.save()
      ctx.translate(x, y)
      ctx.beginPath()
      ctx.rect(0, 0, tileW, tileH)
      ctx.clip()
      drawCrop(ctx, bitmap, tileW, tileH, crop)
      ctx.restore()

      ctx.strokeStyle = '#E4E4E7'
      ctx.lineWidth = 1
      ctx.strokeRect(x + 0.5, y + 0.5, tileW - 1, tileH - 1)
    }
  }

  return canvasToPng(canvas)
}
