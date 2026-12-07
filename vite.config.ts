import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

function freeAiMiddlewarePlugin(): Plugin {
  const attachMiddleware = (middlewares: {
    use: (path: string, handler: (req: any, res: any, next: () => void) => void) => void
  }) => {
    middlewares.use('/api/free-ai/openai', async (req, res, next) => {
      if (req.method !== 'POST') {
        next()
        return
      }

      try {
        const chunks: Buffer[] = []
        for await (const chunk of req) {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
        }
        const bodyText = Buffer.concat(chunks).toString('utf8')

        const controller = new AbortController()
        const timer = setTimeout(() => controller.abort(), 22000)

        const upstream = await fetch('https://text.pollinations.ai/openai', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'WhatIfSimulator/1.0'
          },
          body: bodyText,
          signal: controller.signal
        })

        clearTimeout(timer)
        const text = await upstream.text()
        res.statusCode = upstream.status
        res.setHeader('Content-Type', 'application/json')
        res.end(text)
      } catch (err) {
        res.statusCode = 502
        res.setHeader('Content-Type', 'application/json')
        res.end(
          JSON.stringify({
            error: 'Free AI upstream unreachable',
            detail: err instanceof Error ? err.message : String(err)
          })
        )
      }
    })
  }

  return {
    name: 'free-ai-middleware',
    configureServer(server) {
      attachMiddleware(server.middlewares)
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares)
    }
  }
}

export default defineConfig({
  plugins: [react(), freeAiMiddlewarePlugin()]
})
