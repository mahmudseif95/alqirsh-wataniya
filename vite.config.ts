import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'

/**
 * Exposes the list of media files found in public/projects/ as `virtual:project-media`.
 * Files in /public cannot be listed at runtime, so the list is generated at build time
 * (and refreshed live in dev when files are added or removed).
 */
function projectMedia(): Plugin {
  const id = 'virtual:project-media'
  const resolved = '\0' + id
  const dir = path.resolve(process.cwd(), 'public/projects')
  const scan = () =>
    fs.existsSync(dir)
      ? fs
          .readdirSync(dir)
          .filter((f) => /\.(jpe?g|png|webp|mp4|webm)$/i.test(f))
          .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
          .map((f) => '/projects/' + encodeURIComponent(f))
      : []
  return {
    name: 'project-media',
    resolveId: (i) => (i === id ? resolved : null),
    load: (i) => (i === resolved ? `export default ${JSON.stringify(scan())}` : null),
    configureServer(server) {
      server.watcher.add(dir)
      const refresh = (file: string) => {
        if (!file.replace(/\\/g, '/').includes('/public/projects/')) return
        const mod = server.moduleGraph.getModuleById(resolved)
        if (mod) server.moduleGraph.invalidateModule(mod)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('add', refresh)
      server.watcher.on('unlink', refresh)
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), projectMedia()],
})
