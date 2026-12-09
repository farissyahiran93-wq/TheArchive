import react from '@vitejs/plugin-react'
import { configDefaults, defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { readFile, realpath } from 'node:fs/promises'
import { isAbsolute, relative, resolve } from 'node:path'
import type { PluginContext } from 'rolldown'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  // The public candidate may copy only explicitly reviewed assets; the private
  // target continues to use Vite's ordinary public directory unchanged.
  publicDir: mode === 'public-soft-launch' ? false : 'public',
  plugins: [react(), ...(mode === 'public-soft-launch' ? [{
    name: 'public-reviewed-media',
    async generateBundle(this: Pick<PluginContext, 'emitFile'>) {
      const inventory = JSON.parse(await readFile(new URL('./docs/V12_MEDIA_INVENTORY.json', import.meta.url), 'utf8')) as {
        entries: { path: string; classification: string; sha256: string }[]
      }
      if (!Array.isArray(inventory.entries)) throw new Error('Invalid public media inventory')
      const root = resolve('public'), realRoot = await realpath(root), emitted = new Set<string>()
      for (const item of inventory.entries) {
        if (!['COMMON_PUBLIC', 'CHAPTER_01_PUBLIC'].includes(item.classification) || !item.path.startsWith('public/')) continue
        const absolute = resolve(item.path), name = relative(root, absolute).replaceAll('\\', '/')
        if (!name || name.startsWith('../') || isAbsolute(name) || emitted.has(name)) throw new Error('Invalid or duplicate public asset path')
        const real = await realpath(absolute), realName = relative(realRoot, real)
        if (realName.startsWith('..') || isAbsolute(realName)) throw new Error('Public asset resolves outside public directory')
        const data = await readFile(real)
        if (createHash('sha256').update(data).digest('hex') !== item.sha256) throw new Error(`Reviewed asset changed: ${name}`)
        emitted.add(name)
        this.emitFile({ type: 'asset', fileName: name, source: data })
      }
    },
  }, {
    name: 'public-chapter-content-registry',
    enforce: 'pre' as const,
    resolveId(source: string, importer: string | undefined) {
      if (/^(?:\.\/chapter2Access|\.\/chapter2Reunion|\.\/game\/chapter2Access|\.\/game\/chapter2Reunion|\.\.\/game\/chapter2Access|\.\.\/game\/chapter2Reunion)$/.test(source) && /\/src\/(?:game|ui|App\.tsx)/.test(importer?.replaceAll('\\', '/') ?? ''))
        return fileURLToPath(new URL('./src/game/PrivateChapterAccess.public.ts', import.meta.url))
      if (source === '../content/chatScenes' && importer?.replaceAll('\\', '/').endsWith('/src/ui/sceneMarkers.ts'))
        return fileURLToPath(new URL('./src/content/chatScenes.public.ts', import.meta.url))
      if (source.endsWith('/masterChapterMetadata') && importer?.replaceAll('\\', '/').includes('/src/'))
        return fileURLToPath(new URL('./src/content/masterChapterMetadata.public.ts', import.meta.url))
      // Drop whole private-only UI modules from the public dependency graph;
      // shared Chapter 1 screens (including Lucas's chat) are not replaced.
      if ((/^\.\/(?:Chapter3Chat|Chapter3Trace|Chapter3Voice|Chapter2ActChat|Chapter2TraceRecovery|Chapter2TraceFinale|Chapter2Access|Chapter2Reunion|Chapter2Continuation|DanielLifePhone|RecoveredAudioPlayer)$/.test(source) && importer?.replaceAll('\\', '/').includes('/src/ui/')) || (source === './ui/Chapter2Access' && importer?.replaceAll('\\', '/').endsWith('/src/App.tsx')))
        return fileURLToPath(new URL('./src/ui/PrivateChapterScreens.public.tsx', import.meta.url))
      if ((source === './chapter2ContentRegistry' && /\/src\/game\/chapter2(?:Discussion|Finale|Recovery)\.ts$/.test(importer?.replaceAll('\\', '/') ?? '')) || (source === '../game/chapter2ContentRegistry' && /\/src\/ui\/(?:LucasPhotoChat|RecoveredAudioPlayer)\.tsx$/.test(importer?.replaceAll('\\', '/') ?? '')))
        return fileURLToPath(new URL('./src/game/chapter2ContentRegistry.public.ts', import.meta.url))
      if (source === './chapter2WarningRegistry' && importer?.replaceAll('\\', '/').endsWith('/src/game/chapter2WarningContent.ts'))
        return fileURLToPath(new URL('./src/game/chapter2WarningRegistry.public.ts', import.meta.url))
      if ((source === './chapterContentRegistry' && importer?.replaceAll('\\', '/').endsWith('/src/game/chapter3.ts')) || (source === '../game/chapterContentRegistry' && /\/src\/ui\/Chapter3(?:Chat|Voice)\.tsx$/.test(importer?.replaceAll('\\', '/') ?? '')))
        return fileURLToPath(new URL('./src/game/chapterContentRegistry.public.ts', import.meta.url))
    },
  }] : [])],
  server: { watch: { ignored: ['**/dist-ssr/**', '**/android/**', '**/.npm-cache/**', '**/.gradle-user-home/**', '**/test-results/**'] } },
  test: {
    environment: 'jsdom',
    exclude: [...configDefaults.exclude, 'tests/e2e/**', '**/test-results/**'],
  },
}))
