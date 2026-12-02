import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

function guidePreview() {
  return {
    name: 'local-guide-preview',
    configureServer(server) {
      server.middlewares.use('/blog', async (request, response) => {
        const pathname = (request.url || '/').split('?')[0]
        if (!/^\/(?:[a-z0-9-]+\/?|assets\/[a-z0-9.-]+)?$/.test(pathname)) { response.writeHead(404); response.end('Not found'); return }
        const relative = pathname.startsWith('/assets/') ? pathname.slice(1) : `${pathname.replaceAll('/', '')}${pathname === '/' ? '' : '/'}index.html`
        try {
          const data = await readFile(path.join(process.cwd(), 'dist', 'blog', relative))
          const type = relative.endsWith('.css') ? 'text/css' : relative.endsWith('.js') ? 'text/javascript' : relative.endsWith('.png') ? 'image/png' : 'text/html'
          response.writeHead(200, { 'Content-Type': `${type}${type.startsWith('text/') ? '; charset=utf-8' : ''}` })
          response.end(data)
        } catch { response.writeHead(404, { 'Content-Type': 'text/plain' }); response.end('Guide not found. Run npm run build to generate guides.') }
      })
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), guidePreview()],
  build: {
    // Native modulepreload is supported by the targeted browsers; the injected
    // polyfill would otherwise anchor a lazy chunk to the initial entry graph.
    modulePreload: { polyfill: false },
  },
})
