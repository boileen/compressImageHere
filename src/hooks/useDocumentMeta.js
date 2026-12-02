import { useEffect } from 'react'

const SUFFIX = 'compressImageHere — Local Image Studio'

export default function useDocumentMeta(title, description) {
  useEffect(() => {
    document.title = title ? `${title} · ${SUFFIX}` : SUFFIX

    if (!description) return
    let tag = document.querySelector('meta[name="description"]')
    if (!tag) {
      tag = document.createElement('meta')
      tag.setAttribute('name', 'description')
      document.head.appendChild(tag)
    }
    tag.setAttribute('content', description)
  }, [title, description])
}
