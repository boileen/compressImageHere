import { DecodeError } from './errors.js'

// Do not rasterize SVGs that could load external resources or execute active content.
export function validateSvgDocument(text) {
  if (/<!DOCTYPE|<!ENTITY|<\?xml-stylesheet/i.test(text)) throw new DecodeError('SVG document declarations and external stylesheets are not supported.')
  const document = new DOMParser().parseFromString(text, 'image/svg+xml')
  const root = document.documentElement
  if (root.localName !== 'svg' || root.namespaceURI !== 'http://www.w3.org/2000/svg' || document.querySelector('parsererror')) throw new DecodeError('This is not a valid SVG image.')
  for (const node of [root, ...root.querySelectorAll('*')]) {
    if (['script', 'foreignobject', 'image', 'style', 'iframe', 'object', 'embed', 'audio', 'video', 'animate', 'animatetransform', 'set'].includes(node.localName.toLowerCase())) throw new DecodeError(`SVG element ${node.localName} is not supported. Use a self-contained static SVG.`)
    for (const attr of node.attributes) {
      const name = attr.localName.toLowerCase()
      const value = attr.value.trim()
      if (name.startsWith('on') || name === 'base' || name === 'style' || value.includes('\\') || /@import|expression\s*\(|javascript\s*:/i.test(value)) throw new DecodeError('SVG contains unsupported active or external content.')
      if (name === 'href' && value && !/^#[a-zA-Z_][\w:.-]*$/.test(value)) throw new DecodeError('SVG external references are not supported.')
      for (const match of value.matchAll(/url\s*\(\s*([^)]*)\)/gi)) {
        if (!/^#[a-zA-Z_][\w:.-]*$/.test(match[1].trim().replace(/^['"]|['"]$/g, ''))) throw new DecodeError('SVG external resources are not supported.')
      }
      if (/url\s*\(/i.test(value.replace(/url\s*\([^)]*\)/gi, ''))) throw new DecodeError('Invalid SVG resource reference.')
    }
  }
  return root
}

export async function decodeSafeSvg(file) {
  const root = validateSvgDocument(await file.text())
  const blob = new Blob([new XMLSerializer().serializeToString(root)], { type: 'image/svg+xml' })
  const url = URL.createObjectURL(blob)
  try {
    const image = new Image()
    await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = () => reject(new DecodeError('Could not render this SVG.')); image.src = url })
    if (!image.naturalWidth || !image.naturalHeight) throw new DecodeError('SVG must have usable dimensions or a viewBox.')
    return { image, width: image.naturalWidth, height: image.naturalHeight }
  } finally { URL.revokeObjectURL(url) }
}
