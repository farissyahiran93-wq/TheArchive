import react from '@vitejs/plugin-react'
import { configDefaults, defineConfig } from 'vitest/config'
import type { Plugin } from 'vite'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { mkdir, readFile, realpath, writeFile } from 'node:fs/promises'
import { isAbsolute, relative, resolve } from 'node:path'
import type { PluginContext } from 'rolldown'

let publicModuleChunks: { file: string; modules: string[]; lucideModules: string[]; imports: string[]; dynamicImports: string[] }[] = []
let publicModuleImporters: Record<string, { static: string[]; dynamic: string[] }> = {}
// https://vite.dev/config/
export const episodeRegistry = (episode: number): Plugin => ({
  name: 'episode-registry',
  enforce: 'pre',
  resolveId(source, importer) {
    const module = source.split('/').at(-1)
    if (episode >= 2 && /^(chapter2(Warning(Content|Registry)?|Discussion|Recovery|Finale|ContentRegistry|BoardContent)|Chapter2(ActChat|TraceRecovery|TraceFinale)|RecoveredAudioPlayer|laterStoryPhotos)$/.test(module ?? '')) return
    if (episode >= 4 && module === 'cipherIdentity') return
    if (episode >= 3 && /^(chapter3|chapterContentRegistry|Chapter3(Chat|Voice|Trace))$/.test(module ?? '')) return
    return publicRegistry(source, importer)
  },
})

export default defineConfig(({ mode }) => ({
  // The public candidate may copy only explicitly reviewed assets; the private
  // target continues to use Vite's ordinary public directory unchanged.
  publicDir: mode === 'public-soft-launch' || mode === 'admin-console' ? false : 'public',
  plugins: [react(), ...(mode === 'admin-console' ? [{
    name: 'restricted-admin-entry',
    transformIndexHtml: {
      order: 'pre' as const,
      handler: (html:string) => html.replace('"/src/main.tsx"', '"/src/admin/main.tsx"')
    }
  }] : []), ...(mode === 'private-qa' ? [{
    name: 'private-qa-entry',
    transformIndexHtml: {
      order: 'pre' as const,
      handler: (html:string) => html.replace('"/src/main.tsx"', '"/src/main.qa.tsx"')
    }
  }] : []), ...(mode === 'public-soft-launch' ? [{
    name: 'public-excluded-story-graph',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        if (!html.includes('"/src/main.tsx"')) throw new Error('Expected private HTML entrypoint')
        return html.replace('"/src/main.tsx"', '"/src/main.public.tsx"')
      },
    },
    generateBundle(_options, bundle) {
      const chunks: typeof publicModuleChunks = []
      const importers: Record<string, { static: string[]; dynamic: string[] }> = {}
      const relativeId = (id: string) => relative(process.cwd(), id.split('?')[0]).replaceAll('\\', '/')
      for (const output of Object.values(bundle)) {
        if (output.type !== 'chunk') continue
        const modules: string[] = []
        const lucideModules: string[] = []
        for (const id of Object.keys(output.modules)) {
          const source = id.replaceAll('\\', '/').split('?')[0]
          if (source.includes('/src/admin/')) this.error('Administration code entered the public graph')
          if (source.endsWith('/src/game/fixture.ts')) this.error('Development conversation entered the public graph')
          if (source.endsWith('/src/content/digitalArchive.ts')) this.error('Historical recovered conversations entered the public graph')
          if (/\/src\/game\/chapter2Warning(?:Content)?\.ts$/.test(source))
            this.error('Private Scene 11 runner or installer entered the public graph')
          if (source.endsWith('/src/ui/main-menu-private.css')) this.error('Private episode cover styles entered the public graph')
          if (/(?:^|\/)(?:api|server)\/protected(?:Delivery|-content)\.mjs$/.test(source))
            this.error('Server-only content signing entered the public module graph')
          if (source.endsWith('/src/content/laterStoryPhotos.ts')) this.error('Later-episode photo registry entered the public graph')
          if (/\/src\/content\/e01(?:Slice|Phase03b)\.ts$/.test(source))
            this.error('Archived Bulletin dialogue entered the public module graph')
          if (/\/src\/(?:content\/chapter[345]ScreenplayV13\.ts$|content\/chapter3V13Documents\.ts$|assets\/chapter5-v12\/|ui\/CinematicRescueMedia\.tsx$)/.test(source))
            this.error('Protected V13 screenplay, dossier, or finale media entered the public module graph')
          if (id.replaceAll('\\', '/').endsWith('/src/game/chapterContentRegistry.ts')) this.error('Private Episodes 3–5 content entered the public module graph')
          if (id.replaceAll('\\', '/').endsWith('/src/game/chapter2ContentRegistry.ts')) this.error('Private Episode 2 content entered the public module graph')
          if (id.replaceAll('\\', '/').endsWith('/src/content/scene10Final.ts'))
            this.error('Historical Scene 10 narrative entered the public module graph')
          if (['/src/ui/BulletinSlice.tsx','/src/ui/Phase03bRelease.tsx','/src/content/gcroExport.ts','/docs/narrative/phase-02/assets/GCRO-EXP-20261008-041.txt'].some(path => id.replaceAll('\\', '/').split('?')[0].endsWith(path)))
            this.error('Excluded legacy GCRO content entered the public module graph')
          const path = relativeId(id)
          if (/(?:^|\/)node_modules\/lucide-react\//.test(path)) lucideModules.push(path)
          const info = this.getModuleInfo(id)
          if (info) importers[path] = { static: info.importers.map(relativeId).sort(), dynamic: info.dynamicImporters.map(relativeId).sort() }
          if (!path.startsWith('../') && !path.startsWith('node_modules/') && !path.includes('/node_modules/')) modules.push(path)
        }
        chunks.push({file:output.fileName,modules:modules.sort(),lucideModules:lucideModules.sort(),imports:output.imports,dynamicImports:output.dynamicImports})
      }
      publicModuleChunks=chunks
      publicModuleImporters=importers
    },
    async writeBundle(options) {
      if (!options.dir) this.error('Public graph requires an output directory')
      const chunks=await Promise.all(publicModuleChunks.map(async chunk=>({...chunk,sha256:createHash('sha256').update(await readFile(resolve(options.dir!,chunk.file))).digest('hex')})))
      const lucideSourceHashes = Object.fromEntries(await Promise.all(
        [...new Set(chunks.flatMap(chunk => chunk.lucideModules))].map(async path =>
          [path, createHash('sha256').update(await readFile(path)).digest('hex')]),
      ))
      const graphDir = process.env.VITE_BACKEND === 'firebase' ? 'dist-ssr/v17-inventory'
        : process.env.PLAYWRIGHT_QA_OPENING === '1' ? 'dist-ssr/playwright-inventory' : 'artifacts/v151-inventory'
      await mkdir(graphDir, {recursive:true})
      await writeFile(graphDir+'/public-module-graph.json',JSON.stringify({version:3,chunks,importers:publicModuleImporters,lucideSourceHashes},null,2)+'\n')
    },
  } satisfies Plugin, {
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
  }, episodeRegistry(1)] : [])],
  // A dev-server reload resets the phone during long, clock-controlled scenarios.
  server: mode === 'compatibility-qa' ? { hmr: false, watch: null } :
    { watch: { ignored: ['**/dist-ssr/**', '**/android/**', '**/.npm-cache/**', '**/.gradle-user-home/**', '**/test-results/**'] } },
  test: {
    environment: 'jsdom',
    exclude: [...configDefaults.exclude, 'dist-ssr/**', 'tests/e2e/**', 'tests/firebase/**', '**/test-results/**'],
  },
}))

function publicRegistry(source: string, importer: string | undefined) {
      if ((source === './fixture' || source === '../game/fixture') && importer?.replaceAll('\\', '/').includes('/src/'))
        return fileURLToPath(new URL('./src/game/fixture.public.ts', import.meta.url))
      if (source === '../content/digitalArchive' && importer?.replaceAll('\\', '/').includes('/src/'))
        return fileURLToPath(new URL('./src/content/digitalArchive.public.ts', import.meta.url))
      const warning = /(?:^|\/)(chapter2Warning|chapter2WarningContent)$/.exec(source)
      if (warning && importer?.replaceAll('\\', '/').includes('/src/'))
        return fileURLToPath(new URL(`./src/game/${warning[1]}.public.ts`, import.meta.url))
      const historicalBulletin = /(?:^|\/)(e01Slice|e01Phase03b)$/.exec(source)
      if (historicalBulletin && importer?.replaceAll('\\', '/').includes('/src/'))
        return fileURLToPath(new URL(`./src/content/${historicalBulletin[1]}.public.ts`, import.meta.url))
      if (source === './ui/BulletinSlice' && importer?.replaceAll('\\', '/').endsWith('/src/App.tsx'))
        return fileURLToPath(new URL('./src/ui/BulletinSlice.public.tsx', import.meta.url))
      if (source === '../content/gcroExport' && /\/src\/(?:game|ui)\//.test(importer?.replaceAll('\\', '/') ?? ''))
        return fileURLToPath(new URL('./src/content/gcroExport.public.ts', import.meta.url))
      if ((source === './scene10Final' && importer?.replaceAll('\\', '/').endsWith('/src/content/sourceInvestigations.ts')) ||
          (source === '../content/scene10Final' && /\/src\/(?:game\/scene10Config|ui\/InventorySheet)\.tsx?$/.test(importer?.replaceAll('\\', '/') ?? '')))
        return fileURLToPath(new URL('./src/content/scene10Final.public.ts', import.meta.url))
      if (source === './chapter2BoardContent' && importer?.replaceAll('\\', '/').endsWith('/src/game/masterCaseFile.ts'))
        return fileURLToPath(new URL('./src/game/chapter2BoardContent.public.ts', import.meta.url))
      if (/^(?:\.\/|\.\/game\/|\.\.\/game\/)chapter3$/.test(source) && /\/src\/(?:game|ui|App\.tsx)/.test(importer?.replaceAll('\\', '/') ?? ''))
        return fileURLToPath(new URL('./src/game/chapter3.public.ts', import.meta.url))
      if (/^(?:\.\/|\.\/game\/|\.\.\/game\/)cipherIdentity$/.test(source) && /\/src\/(?:game|ui|App\.tsx)/.test(importer?.replaceAll('\\', '/') ?? ''))
        return fileURLToPath(new URL('./src/game/cipherIdentity.public.ts', import.meta.url))
      if (/^(?:\.\/|\.\/game\/|\.\.\/game\/)(?:chapter2Discussion|chapter2Recovery|chapter2Finale)$/.test(source) && /\/src\/(?:game|ui|App\.tsx)/.test(importer?.replaceAll('\\', '/') ?? ''))
        return fileURLToPath(new URL('./src/game/PrivateChapterEngines.public.ts', import.meta.url))
      if (/^(?:\.\/chapter2Access|\.\/chapter2Reunion|\.\/game\/chapter2Access|\.\/game\/chapter2Reunion|\.\.\/game\/chapter2Access|\.\.\/game\/chapter2Reunion)$/.test(source) && /\/src\/(?:game|ui|App\.tsx)/.test(importer?.replaceAll('\\', '/') ?? ''))
        return fileURLToPath(new URL('./src/game/PrivateChapterAccess.public.ts', import.meta.url))
      if (source === '../content/laterStoryPhotos' && importer?.replaceAll('\\', '/').endsWith('/src/ui/Scene01Chat.tsx'))
        return fileURLToPath(new URL('./src/content/laterStoryPhotos.public.ts', import.meta.url))
      if (source === '../content/chatScenes' && importer?.replaceAll('\\', '/').endsWith('/src/ui/sceneMarkers.ts'))
        return fileURLToPath(new URL('./src/content/chatScenes.public.ts', import.meta.url))
      if (source.endsWith('/masterChapterMetadata') && importer?.replaceAll('\\', '/').includes('/src/'))
        return fileURLToPath(new URL('./src/content/masterChapterMetadata.public.ts', import.meta.url))
      // Drop whole private-only UI modules from the public dependency graph;
      // shared Chapter 1 screens (including Lucas's chat) are not replaced.
      if ((/^\.\/(?:Chapter3Chat|Chapter3Trace|Chapter3Voice|Chapter2ActChat|Chapter2TraceRecovery|Chapter2TraceFinale|Chapter2Access|Chapter2Reunion|Chapter2Continuation|DanielLifePhone|RecoveredAudioPlayer)$/.test(source) && importer?.replaceAll('\\', '/').includes('/src/ui/')) || (source === './ui/Chapter2Access' && importer?.replaceAll('\\', '/').endsWith('/src/App.tsx')))
        return fileURLToPath(new URL('./src/ui/PrivateChapterScreens.public.tsx', import.meta.url))
      if ((source === './chapter2ContentRegistry' && /\/src\/game\/chapter2(?:Discussion|Finale|Recovery)\.ts$/.test(importer?.replaceAll('\\', '/') ?? '')) || (source === '../game/chapter2ContentRegistry' && /\/src\/ui\/(?:LucasPhotoChat|RecoveredAudioPlayer|MasterTrace|Episode2DocumentViewer|UtilityApps)\.tsx$/.test(importer?.replaceAll('\\', '/') ?? '')))
        return fileURLToPath(new URL('./src/game/chapter2ContentRegistry.public.ts', import.meta.url))
      if (source === './chapter2WarningRegistry' && importer?.replaceAll('\\', '/').endsWith('/src/game/chapter2WarningContent.ts'))
        return fileURLToPath(new URL('./src/game/chapter2WarningRegistry.public.ts', import.meta.url))
      if ((source === './chapterContentRegistry' && importer?.replaceAll('\\', '/').endsWith('/src/game/chapter3.ts')) || (source === '../game/chapterContentRegistry' && /\/src\/ui\/(?:Chapter3(?:Chat|Voice|V13Document)|UtilityApps)\.tsx$/.test(importer?.replaceAll('\\', '/') ?? '')))
        return fileURLToPath(new URL('./src/game/chapterContentRegistry.public.ts', import.meta.url))
}
