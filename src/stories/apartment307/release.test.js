import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { moduleFailure } from '../../../scripts/firebase-release-audit.mjs'

const copies = JSON.parse(readFileSync('src/stories/apartment307/SOURCE.json', 'utf8')).copies
const app = 'src/stories/apartment307/app/'
const allowed = new Set(['src/stories/apartment307/adapter.tsx'])

describe('Apartment 307 in the public player', () => {
  it('lets in the synced copy exactly as written, also with Windows line endings', () => {
    expect(Object.keys(copies).length).toBeGreaterThan(30)
    for (const rel of Object.keys(copies)) expect(moduleFailure(app + rel, allowed, copies)).toBeNull()
    const crlf = () => Buffer.from(readFileSync(app + 'App.tsx', 'utf8').replace(/\n/g, '\r\n'))
    expect(moduleFailure(app + 'App.tsx', allowed, copies, crlf)).toBeNull()
  })
  it('keeps out changed copies, chapter modules, unknown files and tests', () => {
    expect(moduleFailure(app + 'App.tsx', allowed, copies, () => Buffer.from('changed'))).toMatch('differs')
    for (const source of [app + 'narrative/chapters/ch01.ts', app + 'toString', 'src/stories/apartment307/session.test.ts'])
      expect(moduleFailure(source, allowed, copies)).toMatch('not approved')
  })
  it('copies no chapter, media text or ending into the app', () => {
    expect(Object.keys(copies).some(rel => rel.startsWith('narrative/chapters/'))).toBe(false)
    expect(readFileSync(app + 'narrative/index.ts', 'utf8')).toMatch('SCENES: CompiledScene[] = []')
    expect(readFileSync(app + 'media/manifest.ts', 'utf8')).toMatch('MEDIA: Record<string, MediaAsset> = {}')
    expect(readFileSync(app + 'narrative/ending.ts', 'utf8')).not.toMatch(/ROUTE_LINES|MOMENTS/)
  })
})
